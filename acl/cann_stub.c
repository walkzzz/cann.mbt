/*
 * cann_stub.c - MoonBit <-> AscendCL adapters for walkzzz/cann.
 *
 * Self-contained: this file declares its own AscendCL prototypes, so it
 * compiles wherever a C11 compiler is available, without the Ascend ACL
 * headers installed. The real libascendcl provides the symbols at link
 * time (only needed when deploying on actual Ascend hardware).
 *
 * MoonBit marshaling facts (see moonbit.h):
 *   - moonbit_string_t is uint16_t* pointing at UTF-16 code units;
 *     length is Moonbit_array_length(s).
 *   - moonbit_bytes_t is uint8_t* pointing at byte data.
 *   - moonbit_make_bytes / moonbit_malloc / libc_free allocate MoonBit heap.
 */

#include "moonbit.h"

/* ---- AscendCL declarations ------------------------------------------------
 *
 * ABI 关键点：aclmdlIODims 的布局由 ACL_MAX_TENSOR_NAME_LEN 决定。若本文件
 * 手抄的常量与真机头文件不一致，aclmdlGetInputDims 会按真机布局写入，
 * 而我们按手抄布局读取 —— dimCount 落在错位偏移上，读到的通常是 0，
 * 结果是「维度静默变成空数组」，不报错、难发现。
 *
 * 因此：只要编译机能找到官方头（真机/装了 CANN toolkit），一律用官方头；
 * 只有在没有 CANN 的机器上（CI 的 x86 构建、本地静态审计）才退化到手抄声明。
 * 手抄声明仅用于让 C 适配层编译通过，不会真的调用必须链接 libascendcl 的路径。
 */
#if defined(__has_include)
#  if __has_include(<acl/acl.h>)
#    include <acl/acl.h>
#    define CANN_HAS_ACL_HEADERS 1
#  endif
#endif

#ifdef CANN_HAS_ACL_HEADERS

/* 官方头在位：类型、枚举、错误码全部来自 CANN 自身，不存在偏移错位风险。 */
#  define CANN_MEMCPY_D2H ACL_MEMCPY_DEVICE_TO_HOST
#  define CANN_ERR_BAD_ALLOC ACL_ERROR_BAD_ALLOC
#  define CANN_ERR_INVALID_PARAM ACL_ERROR_INVALID_PARAM
#  define CANN_ACL_MAX_DIM_CNT ACL_MAX_DIM_CNT

#else /* 无官方头：手抄最小声明，常量对齐 CANN 7.x / 8.x 的 acl_base.h */

typedef int32_t aclError;

typedef struct aclmdlDesc aclmdlDesc;

#  define CANN_ACL_MAX_TENSOR_NAME_LEN 256
#  define CANN_ACL_MAX_DIM_CNT 128

typedef struct aclmdlIODims {
  char name[CANN_ACL_MAX_TENSOR_NAME_LEN];
  size_t dimCount;
  int64_t dims[CANN_ACL_MAX_DIM_CNT];
} aclmdlIODims;

typedef enum cann_aclrtMemcpyKind {
  CANN_ACL_MEMCPY_HOST_TO_HOST = 0,
  CANN_ACL_MEMCPY_HOST_TO_DEVICE = 1,
  CANN_ACL_MEMCPY_DEVICE_TO_HOST = 2,
  CANN_ACL_MEMCPY_DEVICE_TO_DEVICE = 3,
} cann_aclrtMemcpyKind;

extern aclError aclInit(const char *configPath);
extern aclError aclmdlLoadFromFile(const char *modelPath, uint32_t *modelId);
extern aclError aclmdlGetInputDims(const aclmdlDesc *modelDesc, size_t index,
                                   aclmdlIODims *dims);
extern aclError aclmdlGetOutputDims(const aclmdlDesc *modelDesc, size_t index,
                                    aclmdlIODims *dims);
extern aclError aclrtMemcpy(void *dst, size_t destMax, const void *src,
                            size_t count, cann_aclrtMemcpyKind kind);

#  define CANN_MEMCPY_D2H CANN_ACL_MEMCPY_DEVICE_TO_HOST
#  define CANN_ERR_BAD_ALLOC 200000
#  define CANN_ERR_INVALID_PARAM 100000

#endif /* CANN_HAS_ACL_HEADERS */

/* ---- UTF-16 -> UTF-8 conversion (surrogate aware) ---- */

/*
 * Convert a MoonBit UTF-16 string to a NUL-terminated UTF-8 heap buffer.
 * Worst case is 3 bytes per BMP code unit (surrogate pairs yield 4 bytes
 * per 2 units), so length * 3 + 1 is always sufficient.
 * Returns NULL on allocation failure. Caller frees with libc_free.
 */
static char *cann_utf16_to_utf8(moonbit_string_t s, int32_t length) {
  /* 溢出守卫：length * 3 + 1 必须在 int32 内，否则会分配到过小的缓冲区
   * 并在写入时越界。长度超过 ~715MB 的 UTF-16 路径在本场景不可能出现，
   * 但仍显式拒绝，避免把「分配过小」变成堆破坏。 */
  if (length < 0 || length > (int32_t)((2147483647LL - 1) / 3)) {
    return NULL;
  }
  char *out = (char *)moonbit_malloc((size_t)length * 3 + 1);
  if (out == NULL) {
    return NULL;
  }
  size_t n = 0;
  for (int32_t i = 0; i < length; i++) {
    uint32_t cp = s[i];
    if (cp >= 0xD800U && cp <= 0xDBFFU && i + 1 < length &&
        s[i + 1] >= 0xDC00U && s[i + 1] <= 0xDFFFU) {
      /* Surrogate pair: combine into a supplementary code point. */
      cp = 0x10000U + ((cp - 0xD800U) << 10) + (s[i + 1] - 0xDC00U);
      i++;
    } else if (cp >= 0xD800U && cp <= 0xDFFFU) {
      /* 孤立代理项（lone surrogate）不是合法 Unicode 标量值，直接按 3 字节
       * 编码会产出非法 UTF-8。统一替换为 U+FFFD，保证输出永远是合法 UTF-8，
       * 让真机侧的路径解析失败而不是拿到乱码路径。 */
      cp = 0xFFFDU;
    }
    if (cp < 0x80U) {
      out[n++] = (char)cp;
    } else if (cp < 0x800U) {
      out[n++] = (char)(0xC0U | (cp >> 6));
      out[n++] = (char)(0x80U | (cp & 0x3FU));
    } else if (cp < 0x10000U) {
      out[n++] = (char)(0xE0U | (cp >> 12));
      out[n++] = (char)(0x80U | ((cp >> 6) & 0x3FU));
      out[n++] = (char)(0x80U | (cp & 0x3FU));
    } else {
      out[n++] = (char)(0xF0U | (cp >> 18));
      out[n++] = (char)(0x80U | ((cp >> 12) & 0x3FU));
      out[n++] = (char)(0x80U | ((cp >> 6) & 0x3FU));
      out[n++] = (char)(0x80U | (cp & 0x3FU));
    }
  }
  out[n] = '\0';
  return out;
}

/* ---- MoonBit extern adapters ---- */

/*
 * MoonBit extern: acl_init_mbt (acl/extern.mbt).
 * Empty config path passes NULL to aclInit (default configuration).
 */
int32_t moonbit_cann_acl_init(moonbit_string_t config_path) {
  int32_t length = Moonbit_array_length(config_path);
  if (length == 0) {
    return (int32_t)aclInit(NULL);
  }
  char *utf8 = cann_utf16_to_utf8(config_path, length);
  if (utf8 == NULL) {
    return CANN_ERR_BAD_ALLOC;
  }
  aclError status = aclInit(utf8);
  libc_free(utf8);
  return (int32_t)status;
}

/*
 * MoonBit extern: aclmdl_load_from_file_mbt (acl/extern.mbt).
 * Converts the UTF-16 model path to UTF-8 and loads the OM model file.
 */
int32_t moonbit_cann_aclmdl_load_from_file(moonbit_string_t model_path,
                                           uint32_t *out_model_id) {
  *out_model_id = 0;
  int32_t length = Moonbit_array_length(model_path);
  char *utf8 = cann_utf16_to_utf8(model_path, length);
  if (utf8 == NULL) {
    return CANN_ERR_BAD_ALLOC;
  }
  aclError status = aclmdlLoadFromFile(utf8, out_model_id);
  libc_free(utf8);
  return (int32_t)status;
}

/*
 * MoonBit extern: aclmdl_get_input_dims_mbt (acl/extern.mbt).
 * Packs aclmdlIODims.dims into MoonBit Bytes as a little-endian int64
 * sequence (8 bytes per dim). On failure returns empty Bytes.
 */
moonbit_bytes_t moonbit_cann_aclmdl_get_input_dims(int64_t desc, int64_t index,
                                                   int32_t *out_status) {
  aclmdlIODims dims;
  aclError status = aclmdlGetInputDims((const aclmdlDesc *)(intptr_t)desc,
                                       (size_t)index, &dims);
  *out_status = (int32_t)status;
  if (status != 0) {
    return moonbit_make_bytes(0, 0);
  }
  /* dimCount 超出结构体容量意味着 ABI 布局错位：必须显式报错，
   * 不能返回空维度数组让上层静默退化成零维模型。 */
  if (dims.dimCount > CANN_ACL_MAX_DIM_CNT) {
    *out_status = CANN_ERR_INVALID_PARAM;
    return moonbit_make_bytes(0, 0);
  }
  moonbit_bytes_t out = moonbit_make_bytes((int32_t)(dims.dimCount * 8), 0);
  for (size_t i = 0; i < dims.dimCount; i++) {
    uint64_t v = (uint64_t)dims.dims[i];
    for (int j = 0; j < 8; j++) {
      out[i * 8 + (size_t)j] = (uint8_t)(v & 0xFFU);
      v >>= 8;
    }
  }
  return out;
}

/*
 * MoonBit extern: aclmdl_get_output_dims_mbt (acl/extern.mbt).
 * Same packing as the input-dims adapter.
 */
moonbit_bytes_t moonbit_cann_aclmdl_get_output_dims(int64_t desc, int64_t index,
                                                    int32_t *out_status) {
  aclmdlIODims dims;
  aclError status = aclmdlGetOutputDims((const aclmdlDesc *)(intptr_t)desc,
                                        (size_t)index, &dims);
  *out_status = (int32_t)status;
  if (status != 0) {
    return moonbit_make_bytes(0, 0);
  }
  if (dims.dimCount > CANN_ACL_MAX_DIM_CNT) {
    *out_status = CANN_ERR_INVALID_PARAM;
    return moonbit_make_bytes(0, 0);
  }
  moonbit_bytes_t out = moonbit_make_bytes((int32_t)(dims.dimCount * 8), 0);
  for (size_t i = 0; i < dims.dimCount; i++) {
    uint64_t v = (uint64_t)dims.dims[i];
    for (int j = 0; j < 8; j++) {
      out[i * 8 + (size_t)j] = (uint8_t)(v & 0xFFU);
      v >>= 8;
    }
  }
  return out;
}

/*
 * MoonBit extern: aclrt_memcpy_d2h_mbt (acl/extern.mbt).
 * Copies count bytes from device memory into a fresh MoonBit Bytes.
 * A zero count skips the ACL call entirely.
 */
moonbit_bytes_t moonbit_cann_aclrt_memcpy_d2h(int64_t src, int64_t count,
                                              int32_t *out_status) {
  /* MoonBit Bytes 长度上限为 int32；超出时截断分配会导致后续逐字节拷贝越界。 */
  if (count < 0 || count > 2147483647LL) {
    *out_status = CANN_ERR_INVALID_PARAM;
    return moonbit_make_bytes(0, 0);
  }
  if (count == 0) {
    *out_status = 0;
    return moonbit_make_bytes(0, 0);
  }
  uint8_t *host = (uint8_t *)moonbit_malloc((size_t)count);
  if (host == NULL) {
    *out_status = CANN_ERR_BAD_ALLOC;
    return moonbit_make_bytes(0, 0);
  }
  aclError status = aclrtMemcpy(host, (size_t)count, (const void *)(intptr_t)src,
                                (size_t)count, CANN_MEMCPY_D2H);
  *out_status = (int32_t)status;
  moonbit_bytes_t out = moonbit_make_bytes(0, 0);
  if (status == 0) {
    out = moonbit_make_bytes((int32_t)count, 0);
    for (int64_t i = 0; i < count; i++) {
      out[i] = host[i];
    }
  }
  libc_free(host);
  return out;
}
