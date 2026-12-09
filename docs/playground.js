function _M0TPC16string10StringView(param0, param1, param2) {
  this.str = param0;
  this.start = param1;
  this.end = param2;
}
function $oob() {
  throw new Error("Index out of bounds");
}
class $PanicError extends Error {}
function $panic(message) {
  throw new $PanicError(message);
}
function _M0TPB13StringBuilder(param0) {
  this.val = param0;
}
var _M0FPB12random__seed = () => {
  const cryptoObj = globalThis.crypto;
  if (cryptoObj != null && typeof cryptoObj.getRandomValues === "function") {
    try {
      const array = new Uint32Array(1);
      cryptoObj.getRandomValues(array);
      return array[0] | 0; // Convert to signed 32
    } catch (_) {
      // The host refuses Web Crypto here, e.g. Workers at module load
    }
  }
  return Math.floor(Math.random() * 0x100000000) | 0; // Fallback to Math.random
};
var _M0FPB19int__to__string__js = (x, radix) => {
  return x.toString(radix);
};
var _M0FPB21int64__to__string__js = (num, radix) => BigInt.asIntN(64, num).toString(radix);
function $makebytes(a, b) {
  const arr = new Uint8Array(a);
  if (b !== 0) {
    arr.fill(b);
  }
  return arr;
}
function $make_array_len_and_init(a, b) {
  const arr = new Array(a);
  arr.fill(b);
  return arr;
}
function _M0TPB3MapGllE(param0, param1, param2, param3, param4, param5, param6) {
  this.entries = param0;
  this.size = param1;
  this.capacity = param2;
  this.capacity_mask = param3;
  this.grow_at = param4;
  this.head = param5;
  this.tail = param6;
}
function _M0TPB3MapGjbE(param0, param1, param2, param3, param4, param5, param6) {
  this.entries = param0;
  this.size = param1;
  this.capacity = param2;
  this.capacity_mask = param3;
  this.grow_at = param4;
  this.head = param5;
  this.tail = param6;
}
function _M0TPB3MapGlbE(param0, param1, param2, param3, param4, param5, param6) {
  this.entries = param0;
  this.size = param1;
  this.capacity = param2;
  this.capacity_mask = param3;
  this.grow_at = param4;
  this.head = param5;
  this.tail = param6;
}
function _M0TPB5EntryGllE(param0, param1, param2, param3, param4, param5) {
  this.prev = param0;
  this.next = param1;
  this.psl = param2;
  this.hash = param3;
  this.key = param4;
  this.value = param5;
}
function _M0TPB5EntryGlRPB5ArrayGlEE(param0, param1, param2, param3, param4, param5) {
  this.prev = param0;
  this.next = param1;
  this.psl = param2;
  this.hash = param3;
  this.key = param4;
  this.value = param5;
}
function _M0TPB5EntryGjbE(param0, param1, param2, param3, param4, param5) {
  this.prev = param0;
  this.next = param1;
  this.psl = param2;
  this.hash = param3;
  this.key = param4;
  this.value = param5;
}
function _M0TPB5EntryGlbE(param0, param1, param2, param3, param4, param5) {
  this.prev = param0;
  this.next = param1;
  this.psl = param2;
  this.hash = param3;
  this.key = param4;
  this.value = param5;
}
function _M0TPB5EntryGlAyE(param0, param1, param2, param3, param4, param5) {
  this.prev = param0;
  this.next = param1;
  this.psl = param2;
  this.hash = param3;
  this.key = param4;
  this.value = param5;
}
var $bytes_literal$0 = new Uint8Array();
function _M0TPB9ArrayViewGsE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TP37walkzzz4cann4core15DevicePtrHandle(param0) {
  this.raw = param0;
}
function _M0TP37walkzzz4cann4core13ContextHandle(param0) {
  this.raw = param0;
}
function _M0TP37walkzzz4cann4core12StreamHandle(param0) {
  this.raw = param0;
}
function _M0TP37walkzzz4cann4core15ModelDescHandle(param0) {
  this.raw = param0;
}
function _M0TP37walkzzz4cann4core13DatasetHandle(param0) {
  this.raw = param0;
}
function _M0TP37walkzzz4cann4core16DataBufferHandle(param0) {
  this.raw = param0;
}
function _M0DTPC16result6ResultGuRP37walkzzz4cann4core9CannErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGuRP37walkzzz4cann4core9CannErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGuRP37walkzzz4cann4core9CannErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGuRP37walkzzz4cann4core9CannErrorE2Ok.prototype.$tag = 1;
function _M0DTPC15error5Error44walkzzz_2fcann_2fcore_2eCannError_2eAclError(param0) {
  this._0 = param0;
}
_M0DTPC15error5Error44walkzzz_2fcann_2fcore_2eCannError_2eAclError.prototype.$tag = 3;
function _M0DTPC15error5Error48walkzzz_2fcann_2fcore_2eCannError_2eInvalidShape(param0) {
  this._0 = param0;
}
_M0DTPC15error5Error48walkzzz_2fcann_2fcore_2eCannError_2eInvalidShape.prototype.$tag = 2;
function _M0DTPC15error5Error49walkzzz_2fcann_2fcore_2eCannError_2eInvalidTensor(param0) {
  this._0 = param0;
}
_M0DTPC15error5Error49walkzzz_2fcann_2fcore_2eCannError_2eInvalidTensor.prototype.$tag = 1;
function _M0DTPC15error5Error48walkzzz_2fcann_2fcore_2eCannError_2eInvalidState(param0) {
  this._0 = param0;
}
_M0DTPC15error5Error48walkzzz_2fcann_2fcore_2eCannError_2eInvalidState.prototype.$tag = 0;
function _M0TP37walkzzz4cann4mock10MockAclApi(param0, param1, param2, param3, param4, param5, param6, param7, param8, param9, param10, param11, param12, param13, param14, param15, param16, param17, param18, param19, param20, param21) {
  this.fail_next = param0;
  this.device_count = param1;
  this.current_device = param2;
  this.next_ptr = param3;
  this.next_id = param4;
  this.init_calls = param5;
  this.finalize_calls = param6;
  this.call_count = param7;
  this.fail_at = param8;
  this.live_allocs = param9;
  this.live_contexts = param10;
  this.live_streams = param11;
  this.live_models = param12;
  this.live_datasets = param13;
  this.live_buffers = param14;
  this.next_model_id = param15;
  this.descs_ready = param16;
  this.device_memory = param17;
  this.loaded_models = param18;
  this.dataset_buffers = param19;
  this.buffer_ptrs = param20;
  this.buffer_sizes = param21;
}
function _M0TPB9ArrayViewGUlbEE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TPB9ArrayViewGUlAyEE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TPB9ArrayViewGUjbEE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TPB9ArrayViewGUlRPB5ArrayGlEEE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TPB9ArrayViewGUllEE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TPB5ArrayGlE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TPB5ArrayGmE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TPB5ArrayGRPB5ArrayGlEE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TPB5ArrayGiE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0DTPC16result6ResultGRP37walkzzz4cann7runtime5ModelGRP37walkzzz4cann4mock10MockAclApiERP37walkzzz4cann4core9CannErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRP37walkzzz4cann7runtime5ModelGRP37walkzzz4cann4mock10MockAclApiERP37walkzzz4cann4core9CannErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGRP37walkzzz4cann7runtime5ModelGRP37walkzzz4cann4mock10MockAclApiERP37walkzzz4cann4core9CannErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRP37walkzzz4cann7runtime5ModelGRP37walkzzz4cann4mock10MockAclApiERP37walkzzz4cann4core9CannErrorE2Ok.prototype.$tag = 1;
function _M0TP37walkzzz4cann7runtime5ModelGRP37walkzzz4cann4mock10MockAclApiE(param0, param1, param2, param3, param4, param5, param6, param7, param8) {
  this.api = param0;
  this.model_id = param1;
  this.desc = param2;
  this.input_sizes = param3;
  this.output_sizes = param4;
  this.input_dims = param5;
  this.output_dims = param6;
  this.input_dtypes = param7;
  this.output_dtypes = param8;
}
function _M0TPB5ArrayGRP37walkzzz4cann4core13DatasetHandleE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TPB5ArrayGRP37walkzzz4cann4core16DataBufferHandleE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TPB5ArrayGRP37walkzzz4cann4core15DevicePtrHandleE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TPB5ArrayGzE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0DTPC16result6ResultGRPB5ArrayGzERP37walkzzz4cann4core9CannErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRPB5ArrayGzERP37walkzzz4cann4core9CannErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGRPB5ArrayGzERP37walkzzz4cann4core9CannErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRPB5ArrayGzERP37walkzzz4cann4core9CannErrorE2Ok.prototype.$tag = 1;
function _M0DTPC16result6ResultGRP37walkzzz4cann7runtime4CannGRP37walkzzz4cann4mock10MockAclApiERP37walkzzz4cann4core9CannErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRP37walkzzz4cann7runtime4CannGRP37walkzzz4cann4mock10MockAclApiERP37walkzzz4cann4core9CannErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGRP37walkzzz4cann7runtime4CannGRP37walkzzz4cann4mock10MockAclApiERP37walkzzz4cann4core9CannErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRP37walkzzz4cann7runtime4CannGRP37walkzzz4cann4mock10MockAclApiERP37walkzzz4cann4core9CannErrorE2Ok.prototype.$tag = 1;
function _M0TP37walkzzz4cann7runtime4CannGRP37walkzzz4cann4mock10MockAclApiE(param0, param1, param2, param3, param4) {
  this.api = param0;
  this.device_id = param1;
  this.context = param2;
  this.stream = param3;
  this.closed = param4;
}
function _M0TPB5ArrayGsE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
var _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger = { method_0: _M0IPB13StringBuilderPB6Logger13write__string, method_1: _M0IP016_24default__implPB6Logger16write__substringGRPB13StringBuilderE, method_2: _M0IPB13StringBuilderPB6Logger11write__view, method_3: _M0IPB13StringBuilderPB6Logger11write__char, method_4: _M0IP016_24default__implPB6Logger28write__string__interpolationGRPB13StringBuilderE, method_5: _M0IP016_24default__implPB6Logger5writeGRPB13StringBuilderE };
var _M0FP27walkzzz4cann7version = "0.1.2";
var _M0FPB4seed = _M0FPB12random__seed();
var _M0MP37walkzzz4cann7runtime5Model10from__descN7_2abindS1297GRP37walkzzz4cann4mock10MockAclApiE = 0n;
var _M0MP37walkzzz4cann7runtime5Model10from__descN7_2abindS1298GRP37walkzzz4cann4mock10MockAclApiE = 0n;
var _M0FP37walkzzz4cann10playground18cann__dtype__tableN6recordS1452 = new _M0TPC16string10StringView("\n", 0, 1);
function _M0FPB13consume4__acc(acc, input) {
  const _p = (acc >>> 0) + ((Math.imul(input, -1028477379) | 0) >>> 0) | 0;
  return Math.imul(_p << 17 | (_p >>> 15 | 0), 668265263) | 0;
}
function _M0MPC15array10FixedArray12unsafe__blitGRPB17UnsafeMaybeUninitGRP37walkzzz4cann4core13DatasetHandleEE(dst, dst_offset, src, src_offset, len) {
  if (dst === src && dst_offset < src_offset) {
    let _tmp = 0;
    while (true) {
      const i = _tmp;
      if (i < len) {
        const _tmp$2 = dst_offset + i | 0;
        const _tmp$3 = src_offset + i | 0;
        if (_tmp$2 >>> 0 < dst.length) {
          dst[_tmp$2] = _tmp$3 >>> 0 < src.length ? src[_tmp$3] : $oob();
        } else {
          $oob();
        }
        _tmp = i + 1 | 0;
        continue;
      } else {
        return;
      }
    }
  } else {
    let _tmp = len - 1 | 0;
    let _tmp$2 = len > 0;
    while (true) {
      const i = _tmp;
      const _more = _tmp$2;
      if (_more) {
        const _tmp$3 = dst_offset + i | 0;
        const _tmp$4 = src_offset + i | 0;
        if (_tmp$3 >>> 0 < dst.length) {
          dst[_tmp$3] = _tmp$4 >>> 0 < src.length ? src[_tmp$4] : $oob();
        } else {
          $oob();
        }
        _tmp = i - 1 | 0;
        _tmp$2 = i > 0;
        continue;
      } else {
        return;
      }
    }
  }
}
function _M0MPC15array10FixedArray12unsafe__blitGRPB17UnsafeMaybeUninitGiEE(dst, dst_offset, src, src_offset, len) {
  if (dst === src && dst_offset < src_offset) {
    let _tmp = 0;
    while (true) {
      const i = _tmp;
      if (i < len) {
        const _tmp$2 = dst_offset + i | 0;
        const _tmp$3 = src_offset + i | 0;
        if (_tmp$2 >>> 0 < dst.length) {
          dst[_tmp$2] = _tmp$3 >>> 0 < src.length ? src[_tmp$3] : $oob();
        } else {
          $oob();
        }
        _tmp = i + 1 | 0;
        continue;
      } else {
        return;
      }
    }
  } else {
    let _tmp = len - 1 | 0;
    let _tmp$2 = len > 0;
    while (true) {
      const i = _tmp;
      const _more = _tmp$2;
      if (_more) {
        const _tmp$3 = dst_offset + i | 0;
        const _tmp$4 = src_offset + i | 0;
        if (_tmp$3 >>> 0 < dst.length) {
          dst[_tmp$3] = _tmp$4 >>> 0 < src.length ? src[_tmp$4] : $oob();
        } else {
          $oob();
        }
        _tmp = i - 1 | 0;
        _tmp$2 = i > 0;
        continue;
      } else {
        return;
      }
    }
  }
}
function _M0MPB18UninitializedArray12unsafe__blitGlE(dst, dst_offset, src, src_offset, len) {
  _M0MPC15array10FixedArray12unsafe__blitGRPB17UnsafeMaybeUninitGRP37walkzzz4cann4core13DatasetHandleEE(dst, dst_offset, src, src_offset, len);
}
function _M0MPB18UninitializedArray12unsafe__blitGiE(dst, dst_offset, src, src_offset, len) {
  _M0MPC15array10FixedArray12unsafe__blitGRPB17UnsafeMaybeUninitGiEE(dst, dst_offset, src, src_offset, len);
}
function _M0MPB18UninitializedArray23unsafe__make__and__blitGlE(src, allocate_len, src_offset, dst_offset, blit_len) {
  const dst = new Array(allocate_len);
  _M0MPB18UninitializedArray12unsafe__blitGlE(dst, dst_offset, src, src_offset, blit_len);
  return dst;
}
function _M0MPB18UninitializedArray23unsafe__make__and__blitGiE(src, allocate_len, src_offset, dst_offset, blit_len) {
  const dst = new Array(allocate_len);
  _M0MPB18UninitializedArray12unsafe__blitGiE(dst, dst_offset, src, src_offset, blit_len);
  return dst;
}
function _M0MPB13StringBuilder13write__objectGiE(self, obj) {
  _M0IP016_24default__implPB4Show6outputGiE(obj, { self: self, method_table: _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger });
}
function _M0MPB18UninitializedArray23make__and__blit_2einnerGlE(src, allocate_len, len, src_offset, dst_offset) {
  let _tmp;
  if (allocate_len >= 0) {
    let _tmp$2;
    if (len >= 0) {
      let _tmp$3;
      const _p = src.length;
      if (src_offset >= 0 && src_offset <= (_p - len | 0)) {
        _tmp$3 = dst_offset >= 0 && dst_offset <= (allocate_len - len | 0);
      } else {
        _tmp$3 = false;
      }
      _tmp$2 = _tmp$3;
    } else {
      _tmp$2 = false;
    }
    _tmp = _tmp$2;
  } else {
    _tmp = false;
  }
  if (_tmp) {
    return _M0MPB18UninitializedArray23unsafe__make__and__blitGlE(src, allocate_len, src_offset, dst_offset, len);
  } else {
    const _string_builder = _M0MPB13StringBuilder21StringBuilder_2einner(8);
    const _p = "bounds check failed: allocate_len = ";
    _string_builder.val = `${_string_builder.val}${_p}`;
    _M0MPB13StringBuilder13write__objectGiE(_string_builder, allocate_len);
    const _p$2 = ", src_offset = ";
    _string_builder.val = `${_string_builder.val}${_p$2}`;
    _M0MPB13StringBuilder13write__objectGiE(_string_builder, src_offset);
    const _p$3 = ", dst_offset = ";
    _string_builder.val = `${_string_builder.val}${_p$3}`;
    _M0MPB13StringBuilder13write__objectGiE(_string_builder, dst_offset);
    const _p$4 = ", len = ";
    _string_builder.val = `${_string_builder.val}${_p$4}`;
    _M0MPB13StringBuilder13write__objectGiE(_string_builder, len);
    const _p$5 = ", src.length = ";
    _string_builder.val = `${_string_builder.val}${_p$5}`;
    _M0MPB13StringBuilder13write__objectGiE(_string_builder, src.length);
    return $panic(_string_builder.val);
  }
}
function _M0MPB18UninitializedArray23make__and__blit_2einnerGiE(src, allocate_len, len, src_offset, dst_offset) {
  let _tmp;
  if (allocate_len >= 0) {
    let _tmp$2;
    if (len >= 0) {
      let _tmp$3;
      const _p = src.length;
      if (src_offset >= 0 && src_offset <= (_p - len | 0)) {
        _tmp$3 = dst_offset >= 0 && dst_offset <= (allocate_len - len | 0);
      } else {
        _tmp$3 = false;
      }
      _tmp$2 = _tmp$3;
    } else {
      _tmp$2 = false;
    }
    _tmp = _tmp$2;
  } else {
    _tmp = false;
  }
  if (_tmp) {
    return _M0MPB18UninitializedArray23unsafe__make__and__blitGiE(src, allocate_len, src_offset, dst_offset, len);
  } else {
    const _string_builder = _M0MPB13StringBuilder21StringBuilder_2einner(8);
    const _p = "bounds check failed: allocate_len = ";
    _string_builder.val = `${_string_builder.val}${_p}`;
    _M0MPB13StringBuilder13write__objectGiE(_string_builder, allocate_len);
    const _p$2 = ", src_offset = ";
    _string_builder.val = `${_string_builder.val}${_p$2}`;
    _M0MPB13StringBuilder13write__objectGiE(_string_builder, src_offset);
    const _p$3 = ", dst_offset = ";
    _string_builder.val = `${_string_builder.val}${_p$3}`;
    _M0MPB13StringBuilder13write__objectGiE(_string_builder, dst_offset);
    const _p$4 = ", len = ";
    _string_builder.val = `${_string_builder.val}${_p$4}`;
    _M0MPB13StringBuilder13write__objectGiE(_string_builder, len);
    const _p$5 = ", src.length = ";
    _string_builder.val = `${_string_builder.val}${_p$5}`;
    _M0MPB13StringBuilder13write__objectGiE(_string_builder, src.length);
    return $panic(_string_builder.val);
  }
}
function _M0MPB13StringBuilder21StringBuilder_2einner(capacity) {
  return capacity >= 0 ? new _M0TPB13StringBuilder("") : $panic("capacity must be non-negative");
}
function _M0IPB13StringBuilderPB6Logger11write__char(self, ch) {
  self.val = `${self.val}${String.fromCodePoint(ch)}`;
}
function _M0IPB13StringBuilderPB6Logger13write__string(self, str) {
  self.val = `${self.val}${str}`;
}
function _M0FPB14avalanche__acc(acc) {
  let acc$2 = acc;
  acc$2 = acc$2 ^ (acc$2 >>> 15 | 0);
  acc$2 = Math.imul(acc$2, -2048144777) | 0;
  acc$2 = acc$2 ^ (acc$2 >>> 13 | 0);
  acc$2 = Math.imul(acc$2, -1028477379) | 0;
  acc$2 = acc$2 ^ (acc$2 >>> 16 | 0);
  return acc$2;
}
function _M0FPB13finalize__acc(acc) {
  return _M0FPB14avalanche__acc(acc);
}
function _M0IP016_24default__implPB6Logger28write__string__interpolationGRPB13StringBuilderE(self, show) {
  show.method_table.method_0(show.self, { self: self, method_table: _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger });
}
function _M0IP016_24default__implPB6Logger5writeGRPB13StringBuilderE(self, show) {
  show.method_table.method_0(show.self, { self: self, method_table: _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger });
}
function _M0MPC16string6String21clamped__view_2einner(self, start, end) {
  const len = self.length;
  let lo;
  if (start <= 0) {
    lo = 0;
  } else {
    if (start >= len) {
      lo = len;
    } else {
      let _tmp;
      const _p = self.charCodeAt(start);
      if (_p >= 56320 && _p <= 57343) {
        const _p$2 = self.charCodeAt(start - 1 | 0);
        _tmp = _p$2 >= 55296 && _p$2 <= 56319;
      } else {
        _tmp = false;
      }
      if (_tmp) {
        lo = start + 1 | 0;
      } else {
        lo = start;
      }
    }
  }
  let hi;
  if (end === undefined) {
    hi = len;
  } else {
    const _Some = end;
    const _e = _Some;
    if (_e <= 0) {
      hi = 0;
    } else {
      if (_e >= len) {
        hi = len;
      } else {
        let _tmp;
        const _p = self.charCodeAt(_e);
        if (_p >= 56320 && _p <= 57343) {
          const _p$2 = self.charCodeAt(_e - 1 | 0);
          _tmp = _p$2 >= 55296 && _p$2 <= 56319;
        } else {
          _tmp = false;
        }
        if (_tmp) {
          hi = _e - 1 | 0;
        } else {
          hi = _e;
        }
      }
    }
  }
  return lo >= hi ? new _M0TPC16string10StringView(self, lo, lo) : new _M0TPC16string10StringView(self, lo, hi);
}
function _M0IP016_24default__implPB6Logger16write__substringGRPB13StringBuilderE(self, value, start, len) {
  _M0IPB13StringBuilderPB6Logger11write__view(self, _M0MPC16string6String21clamped__view_2einner(value, start, start + len | 0));
}
function _M0IP016_24default__implPB4Show6outputGiE(self, logger) {
  logger.method_table.method_0(logger.self, _M0IPC13int3IntPB4Show10to__string(self));
}
function _M0MPC13int3Int18to__string_2einner(self, radix) {
  return _M0FPB19int__to__string__js(self, radix);
}
function _M0MPC15int645Int6418to__string_2einner(self, radix) {
  return _M0FPB21int64__to__string__js(self, radix);
}
function _M0MPC16string10StringView9to__owned(self) {
  return self.str.substring(self.start, self.end);
}
function _M0IPB13StringBuilderPB6Logger11write__view(self, str) {
  self.val = `${self.val}${_M0MPC16string10StringView9to__owned(str)}`;
}
function _M0FPB23array__growth__capacity(current, len, required) {
  if (required < len) {
    $panic("Array capacity overflow");
  }
  const start = current === 0 ? 8 : current;
  let _tmp = start;
  while (true) {
    const space = _tmp;
    if (space < required) {
      const next = Math.imul(space, 2) | 0;
      if (next <= space) {
        return required;
      }
      _tmp = next;
      continue;
    } else {
      return space;
    }
  }
}
function _M0MPC15array5Array8capacityGlE(self) {
  return self.buf.length;
}
function _M0MPC15array5Array8capacityGiE(self) {
  return self.buf.length;
}
function _M0MPC15array5Array14resize__bufferGlE(self, new_capacity) {
  const old_buf = self.buf;
  self.buf = [];
  const len = self.len;
  const copy_len = len < new_capacity ? len : new_capacity;
  const new_buf = _M0MPB18UninitializedArray23make__and__blit_2einnerGlE(old_buf, new_capacity, copy_len, 0, 0);
  self.buf = new_buf;
}
function _M0MPC15array5Array14resize__bufferGiE(self, new_capacity) {
  const old_buf = self.buf;
  self.buf = [];
  const len = self.len;
  const copy_len = len < new_capacity ? len : new_capacity;
  const new_buf = _M0MPB18UninitializedArray23make__and__blit_2einnerGiE(old_buf, new_capacity, copy_len, 0, 0);
  self.buf = new_buf;
}
function _M0MPC15array5Array7reallocGlE(self, required) {
  const old_cap = _M0MPC15array5Array8capacityGlE(self);
  const new_cap = _M0FPB23array__growth__capacity(old_cap, self.len, required);
  _M0MPC15array5Array14resize__bufferGlE(self, new_cap);
}
function _M0MPC15array5Array7reallocGiE(self, required) {
  const old_cap = _M0MPC15array5Array8capacityGiE(self);
  const new_cap = _M0FPB23array__growth__capacity(old_cap, self.len, required);
  _M0MPC15array5Array14resize__bufferGiE(self, new_cap);
}
function _M0MPC15array5Array4pushGlE(self, value) {
  if (self.len === self.buf.length) {
    _M0MPC15array5Array7reallocGlE(self, self.len + 1 | 0);
  }
  const length = self.len;
  self.buf[length] = value;
  self.len = length + 1 | 0;
}
function _M0MPC15array5Array4pushGiE(self, value) {
  if (self.len === self.buf.length) {
    _M0MPC15array5Array7reallocGiE(self, self.len + 1 | 0);
  }
  const length = self.len;
  self.buf[length] = value;
  self.len = length + 1 | 0;
}
function _M0IPC16string6StringPB12ToStringView16to__string__view(self) {
  return new _M0TPC16string10StringView(self, 0, self.length);
}
function _M0FPB19join__string__viewsGsE(parts, separator) {
  if ((parts.end - parts.start | 0) === 0) {
    return "";
  } else {
    if ((parts.end - parts.start | 0) === 1) {
      const _one = parts.buf[parts.start];
      return _M0MPC16string10StringView9to__owned(_M0IPC16string6StringPB12ToStringView16to__string__view(_one));
    } else {
      const _first = parts.buf[parts.start];
      const _x_buf = parts.buf;
      const _x_start = 1 + parts.start | 0;
      const _x_end = parts.end;
      const separator$2 = _M0MPC16string10StringView9to__owned(separator);
      let result = _M0MPC16string10StringView9to__owned(_M0IPC16string6StringPB12ToStringView16to__string__view(_first));
      const _bind = _x_end - _x_start | 0;
      let _tmp = 0;
      while (true) {
        const _ = _tmp;
        if (_ < _bind) {
          const part = _x_buf[_x_start + _ | 0];
          result = `${result}${separator$2}`;
          result = `${result}${_M0MPC16string10StringView9to__owned(_M0IPC16string6StringPB12ToStringView16to__string__view(part))}`;
          _tmp = _ + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      return result;
    }
  }
}
function _M0IPC13int3IntPB4Show10to__string(self) {
  return _M0MPC13int3Int18to__string_2einner(self, 10);
}
function _M0MPC15array9ArrayView4joinGsE(self, separator) {
  return _M0FPB19join__string__viewsGsE(self, separator);
}
function _M0FPB21calc__grow__threshold(capacity) {
  return (Math.imul(capacity / 16 | 0, 13) | 0) + ((Math.imul(capacity % 16 | 0, 13) | 0) / 16 | 0) | 0;
}
function _M0MPC13int3Int20next__power__of__two(self) {
  if (self >= 0) {
    if (self <= 1) {
      return 1;
    }
    if (self > 1073741824) {
      return 1073741824;
    }
    return (2147483647 >> (Math.clz32(self - 1 | 0) - 1 | 0)) + 1 | 0;
  } else {
    return $panic();
  }
}
function _M0FPB8new__mapGllE(capacity) {
  const capacity$2 = _M0MPC13int3Int20next__power__of__two(capacity);
  const _bind = capacity$2 - 1 | 0;
  const _bind$2 = _M0FPB21calc__grow__threshold(capacity$2);
  const _bind$3 = $make_array_len_and_init(capacity$2, undefined);
  const _bind$4 = undefined;
  return new _M0TPB3MapGllE(_bind$3, 0, capacity$2, _bind, _bind$2, _bind$4, -1);
}
function _M0FPB8new__mapGjbE(capacity) {
  const capacity$2 = _M0MPC13int3Int20next__power__of__two(capacity);
  const _bind = capacity$2 - 1 | 0;
  const _bind$2 = _M0FPB21calc__grow__threshold(capacity$2);
  const _bind$3 = $make_array_len_and_init(capacity$2, undefined);
  const _bind$4 = undefined;
  return new _M0TPB3MapGjbE(_bind$3, 0, capacity$2, _bind, _bind$2, _bind$4, -1);
}
function _M0FPB8new__mapGlbE(capacity) {
  const capacity$2 = _M0MPC13int3Int20next__power__of__two(capacity);
  const _bind = capacity$2 - 1 | 0;
  const _bind$2 = _M0FPB21calc__grow__threshold(capacity$2);
  const _bind$3 = $make_array_len_and_init(capacity$2, undefined);
  const _bind$4 = undefined;
  return new _M0TPB3MapGlbE(_bind$3, 0, capacity$2, _bind, _bind$2, _bind$4, -1);
}
function _M0FPB21capacity__for__length(length) {
  if (length <= _M0FPB21calc__grow__threshold(1073741824)) {
    let capacity = _M0MPC13int3Int20next__power__of__two(length);
    if (length > _M0FPB21calc__grow__threshold(capacity)) {
      capacity = Math.imul(capacity, 2) | 0;
    }
    return capacity;
  } else {
    return $panic("Map capacity overflow");
  }
}
function _M0MPB3Map20add__entry__to__tailGllE(self, idx, entry) {
  const _bind = self.tail;
  if (_bind === -1) {
    self.head = entry;
  } else {
    const _tmp = self.entries;
    const _p = _bind >>> 0 < _tmp.length ? _tmp[_bind] : $oob();
    let _tmp$2;
    if (_p === undefined) {
      _tmp$2 = $panic();
    } else {
      const _p$2 = _p;
      _tmp$2 = _p$2;
    }
    _tmp$2.next = entry;
  }
  self.tail = idx;
  self.entries[idx] = entry;
  self.size = self.size + 1 | 0;
}
function _M0MPB3Map20add__entry__to__tailGjbE(self, idx, entry) {
  const _bind = self.tail;
  if (_bind === -1) {
    self.head = entry;
  } else {
    const _tmp = self.entries;
    const _p = _bind >>> 0 < _tmp.length ? _tmp[_bind] : $oob();
    let _tmp$2;
    if (_p === undefined) {
      _tmp$2 = $panic();
    } else {
      const _p$2 = _p;
      _tmp$2 = _p$2;
    }
    _tmp$2.next = entry;
  }
  self.tail = idx;
  self.entries[idx] = entry;
  self.size = self.size + 1 | 0;
}
function _M0MPB3Map20add__entry__to__tailGlbE(self, idx, entry) {
  const _bind = self.tail;
  if (_bind === -1) {
    self.head = entry;
  } else {
    const _tmp = self.entries;
    const _p = _bind >>> 0 < _tmp.length ? _tmp[_bind] : $oob();
    let _tmp$2;
    if (_p === undefined) {
      _tmp$2 = $panic();
    } else {
      const _p$2 = _p;
      _tmp$2 = _p$2;
    }
    _tmp$2.next = entry;
  }
  self.tail = idx;
  self.entries[idx] = entry;
  self.size = self.size + 1 | 0;
}
function _M0MPB3Map10set__entryGllE(self, entry, new_idx) {
  const _bind = entry.next;
  if (_bind === undefined) {
    self.tail = new_idx;
  } else {
    const _Some = _bind;
    const _next = _Some;
    _next.prev = new_idx;
  }
  self.entries[new_idx] = entry;
}
function _M0MPB3Map10set__entryGjbE(self, entry, new_idx) {
  const _bind = entry.next;
  if (_bind === undefined) {
    self.tail = new_idx;
  } else {
    const _Some = _bind;
    const _next = _Some;
    _next.prev = new_idx;
  }
  self.entries[new_idx] = entry;
}
function _M0MPB3Map10set__entryGlbE(self, entry, new_idx) {
  const _bind = entry.next;
  if (_bind === undefined) {
    self.tail = new_idx;
  } else {
    const _Some = _bind;
    const _next = _Some;
    _next.prev = new_idx;
  }
  self.entries[new_idx] = entry;
}
function _M0MPB3Map10push__awayGllE(self, idx, entry) {
  let _tmp = entry.psl + 1 | 0;
  let _tmp$2 = idx + 1 & self.capacity_mask;
  let _tmp$3 = entry;
  while (true) {
    const psl = _tmp;
    const idx$2 = _tmp$2;
    const entry$2 = _tmp$3;
    const _bind = self.entries[idx$2];
    if (_bind === undefined) {
      entry$2.psl = psl;
      _M0MPB3Map10set__entryGllE(self, entry$2, idx$2);
      return;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (psl > _curr_entry.psl) {
        entry$2.psl = psl;
        _M0MPB3Map10set__entryGllE(self, entry$2, idx$2);
        _tmp = _curr_entry.psl + 1 | 0;
        _tmp$2 = idx$2 + 1 & self.capacity_mask;
        _tmp$3 = _curr_entry;
        continue;
      } else {
        _tmp = psl + 1 | 0;
        _tmp$2 = idx$2 + 1 & self.capacity_mask;
        continue;
      }
    }
  }
}
function _M0MPB3Map10push__awayGjbE(self, idx, entry) {
  let _tmp = entry.psl + 1 | 0;
  let _tmp$2 = idx + 1 & self.capacity_mask;
  let _tmp$3 = entry;
  while (true) {
    const psl = _tmp;
    const idx$2 = _tmp$2;
    const entry$2 = _tmp$3;
    const _bind = self.entries[idx$2];
    if (_bind === undefined) {
      entry$2.psl = psl;
      _M0MPB3Map10set__entryGjbE(self, entry$2, idx$2);
      return;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (psl > _curr_entry.psl) {
        entry$2.psl = psl;
        _M0MPB3Map10set__entryGjbE(self, entry$2, idx$2);
        _tmp = _curr_entry.psl + 1 | 0;
        _tmp$2 = idx$2 + 1 & self.capacity_mask;
        _tmp$3 = _curr_entry;
        continue;
      } else {
        _tmp = psl + 1 | 0;
        _tmp$2 = idx$2 + 1 & self.capacity_mask;
        continue;
      }
    }
  }
}
function _M0MPB3Map10push__awayGlbE(self, idx, entry) {
  let _tmp = entry.psl + 1 | 0;
  let _tmp$2 = idx + 1 & self.capacity_mask;
  let _tmp$3 = entry;
  while (true) {
    const psl = _tmp;
    const idx$2 = _tmp$2;
    const entry$2 = _tmp$3;
    const _bind = self.entries[idx$2];
    if (_bind === undefined) {
      entry$2.psl = psl;
      _M0MPB3Map10set__entryGlbE(self, entry$2, idx$2);
      return;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (psl > _curr_entry.psl) {
        entry$2.psl = psl;
        _M0MPB3Map10set__entryGlbE(self, entry$2, idx$2);
        _tmp = _curr_entry.psl + 1 | 0;
        _tmp$2 = idx$2 + 1 & self.capacity_mask;
        _tmp$3 = _curr_entry;
        continue;
      } else {
        _tmp = psl + 1 | 0;
        _tmp$2 = idx$2 + 1 & self.capacity_mask;
        continue;
      }
    }
  }
}
function _M0MPB3Map20rehash__place__entryGllE(self, outer) {
  const hash = outer.hash;
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      outer.psl = psl;
      outer.prev = self.tail;
      _M0MPB3Map20add__entry__to__tailGllE(self, idx, outer);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr = _Some;
      if (psl > _curr.psl) {
        _M0MPB3Map10push__awayGllE(self, idx, _curr);
        outer.psl = psl;
        outer.prev = self.tail;
        _M0MPB3Map20add__entry__to__tailGllE(self, idx, outer);
        return undefined;
      } else {
        _tmp = psl + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
  }
}
function _M0MPB3Map20rehash__place__entryGjbE(self, outer) {
  const hash = outer.hash;
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      outer.psl = psl;
      outer.prev = self.tail;
      _M0MPB3Map20add__entry__to__tailGjbE(self, idx, outer);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr = _Some;
      if (psl > _curr.psl) {
        _M0MPB3Map10push__awayGjbE(self, idx, _curr);
        outer.psl = psl;
        outer.prev = self.tail;
        _M0MPB3Map20add__entry__to__tailGjbE(self, idx, outer);
        return undefined;
      } else {
        _tmp = psl + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
  }
}
function _M0MPB3Map20rehash__place__entryGlbE(self, outer) {
  const hash = outer.hash;
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      outer.psl = psl;
      outer.prev = self.tail;
      _M0MPB3Map20add__entry__to__tailGlbE(self, idx, outer);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr = _Some;
      if (psl > _curr.psl) {
        _M0MPB3Map10push__awayGlbE(self, idx, _curr);
        outer.psl = psl;
        outer.prev = self.tail;
        _M0MPB3Map20add__entry__to__tailGlbE(self, idx, outer);
        return undefined;
      } else {
        _tmp = psl + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
  }
}
function _M0MPB3Map4growGllE(self) {
  const old_head = self.head;
  const new_capacity = self.capacity << 1;
  self.entries = $make_array_len_and_init(new_capacity, undefined);
  self.capacity = new_capacity;
  self.capacity_mask = new_capacity - 1 | 0;
  self.grow_at = _M0FPB21calc__grow__threshold(self.capacity);
  self.size = 0;
  self.head = undefined;
  self.tail = -1;
  let _tmp = old_head;
  while (true) {
    const x = _tmp;
    if (x === undefined) {
      return;
    } else {
      const _Some = x;
      const _e = _Some;
      const next_in_chain = _e.next;
      _e.next = undefined;
      _M0MPB3Map20rehash__place__entryGllE(self, _e);
      _tmp = next_in_chain;
      continue;
    }
  }
}
function _M0MPB3Map4growGjbE(self) {
  const old_head = self.head;
  const new_capacity = self.capacity << 1;
  self.entries = $make_array_len_and_init(new_capacity, undefined);
  self.capacity = new_capacity;
  self.capacity_mask = new_capacity - 1 | 0;
  self.grow_at = _M0FPB21calc__grow__threshold(self.capacity);
  self.size = 0;
  self.head = undefined;
  self.tail = -1;
  let _tmp = old_head;
  while (true) {
    const x = _tmp;
    if (x === undefined) {
      return;
    } else {
      const _Some = x;
      const _e = _Some;
      const next_in_chain = _e.next;
      _e.next = undefined;
      _M0MPB3Map20rehash__place__entryGjbE(self, _e);
      _tmp = next_in_chain;
      continue;
    }
  }
}
function _M0MPB3Map4growGlbE(self) {
  const old_head = self.head;
  const new_capacity = self.capacity << 1;
  self.entries = $make_array_len_and_init(new_capacity, undefined);
  self.capacity = new_capacity;
  self.capacity_mask = new_capacity - 1 | 0;
  self.grow_at = _M0FPB21calc__grow__threshold(self.capacity);
  self.size = 0;
  self.head = undefined;
  self.tail = -1;
  let _tmp = old_head;
  while (true) {
    const x = _tmp;
    if (x === undefined) {
      return;
    } else {
      const _Some = x;
      const _e = _Some;
      const next_in_chain = _e.next;
      _e.next = undefined;
      _M0MPB3Map20rehash__place__entryGlbE(self, _e);
      _tmp = next_in_chain;
      continue;
    }
  }
}
function _M0MPB3Map15set__with__hashGllE(self, key, value, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      if (self.size >= self.grow_at) {
        _M0MPB3Map4growGllE(self);
        _tmp = 0;
        _tmp$2 = hash & self.capacity_mask;
        continue;
      }
      const _bind$2 = self.tail;
      const _bind$3 = undefined;
      const entry = new _M0TPB5EntryGllE(_bind$2, _bind$3, psl, hash, key, value);
      _M0MPB3Map20add__entry__to__tailGllE(self, idx, entry);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (_curr_entry.hash === hash && BigInt.asUintN(64, _curr_entry.key) === BigInt.asUintN(64, key)) {
        _curr_entry.value = value;
        return undefined;
      }
      if (psl > _curr_entry.psl) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGllE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        _M0MPB3Map10push__awayGllE(self, idx, _curr_entry);
        const _bind$2 = self.tail;
        const _bind$3 = undefined;
        const entry = new _M0TPB5EntryGllE(_bind$2, _bind$3, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGllE(self, idx, entry);
        return undefined;
      }
      _tmp = psl + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map15set__with__hashGlRPB5ArrayGlEE(self, key, value, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      if (self.size >= self.grow_at) {
        _M0MPB3Map4growGllE(self);
        _tmp = 0;
        _tmp$2 = hash & self.capacity_mask;
        continue;
      }
      const _bind$2 = self.tail;
      const _bind$3 = undefined;
      const entry = new _M0TPB5EntryGlRPB5ArrayGlEE(_bind$2, _bind$3, psl, hash, key, value);
      _M0MPB3Map20add__entry__to__tailGllE(self, idx, entry);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (_curr_entry.hash === hash && BigInt.asUintN(64, _curr_entry.key) === BigInt.asUintN(64, key)) {
        _curr_entry.value = value;
        return undefined;
      }
      if (psl > _curr_entry.psl) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGllE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        _M0MPB3Map10push__awayGllE(self, idx, _curr_entry);
        const _bind$2 = self.tail;
        const _bind$3 = undefined;
        const entry = new _M0TPB5EntryGlRPB5ArrayGlEE(_bind$2, _bind$3, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGllE(self, idx, entry);
        return undefined;
      }
      _tmp = psl + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map15set__with__hashGjbE(self, key, value, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      if (self.size >= self.grow_at) {
        _M0MPB3Map4growGjbE(self);
        _tmp = 0;
        _tmp$2 = hash & self.capacity_mask;
        continue;
      }
      const _bind$2 = self.tail;
      const _bind$3 = undefined;
      const entry = new _M0TPB5EntryGjbE(_bind$2, _bind$3, psl, hash, key, value);
      _M0MPB3Map20add__entry__to__tailGjbE(self, idx, entry);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (_curr_entry.hash === hash && _curr_entry.key === key) {
        _curr_entry.value = value;
        return undefined;
      }
      if (psl > _curr_entry.psl) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGjbE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        _M0MPB3Map10push__awayGjbE(self, idx, _curr_entry);
        const _bind$2 = self.tail;
        const _bind$3 = undefined;
        const entry = new _M0TPB5EntryGjbE(_bind$2, _bind$3, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGjbE(self, idx, entry);
        return undefined;
      }
      _tmp = psl + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map15set__with__hashGlbE(self, key, value, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      if (self.size >= self.grow_at) {
        _M0MPB3Map4growGlbE(self);
        _tmp = 0;
        _tmp$2 = hash & self.capacity_mask;
        continue;
      }
      const _bind$2 = self.tail;
      const _bind$3 = undefined;
      const entry = new _M0TPB5EntryGlbE(_bind$2, _bind$3, psl, hash, key, value);
      _M0MPB3Map20add__entry__to__tailGlbE(self, idx, entry);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (_curr_entry.hash === hash && BigInt.asUintN(64, _curr_entry.key) === BigInt.asUintN(64, key)) {
        _curr_entry.value = value;
        return undefined;
      }
      if (psl > _curr_entry.psl) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGlbE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        _M0MPB3Map10push__awayGlbE(self, idx, _curr_entry);
        const _bind$2 = self.tail;
        const _bind$3 = undefined;
        const entry = new _M0TPB5EntryGlbE(_bind$2, _bind$3, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGlbE(self, idx, entry);
        return undefined;
      }
      _tmp = psl + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map15set__with__hashGlAyE(self, key, value, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      if (self.size >= self.grow_at) {
        _M0MPB3Map4growGllE(self);
        _tmp = 0;
        _tmp$2 = hash & self.capacity_mask;
        continue;
      }
      const _bind$2 = self.tail;
      const _bind$3 = undefined;
      const entry = new _M0TPB5EntryGlAyE(_bind$2, _bind$3, psl, hash, key, value);
      _M0MPB3Map20add__entry__to__tailGllE(self, idx, entry);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (_curr_entry.hash === hash && BigInt.asUintN(64, _curr_entry.key) === BigInt.asUintN(64, key)) {
        _curr_entry.value = value;
        return undefined;
      }
      if (psl > _curr_entry.psl) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGllE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        _M0MPB3Map10push__awayGllE(self, idx, _curr_entry);
        const _bind$2 = self.tail;
        const _bind$3 = undefined;
        const entry = new _M0TPB5EntryGlAyE(_bind$2, _bind$3, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGllE(self, idx, entry);
        return undefined;
      }
      _tmp = psl + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map3setGllE(self, key, value) {
  _M0MPB3Map15set__with__hashGllE(self, key, value, _M0IPC15int645Int64PB4Hash4hash(key));
}
function _M0MPB3Map3setGlRPB5ArrayGlEE(self, key, value) {
  _M0MPB3Map15set__with__hashGlRPB5ArrayGlEE(self, key, value, _M0IPC15int645Int64PB4Hash4hash(key));
}
function _M0MPB3Map3setGjbE(self, key, value) {
  _M0MPB3Map15set__with__hashGjbE(self, key, value, _M0IPC14uint4UIntPB4Hash4hash(key));
}
function _M0MPB3Map3setGlbE(self, key, value) {
  _M0MPB3Map15set__with__hashGlbE(self, key, value, _M0IPC15int645Int64PB4Hash4hash(key));
}
function _M0MPB3Map3setGlAyE(self, key, value) {
  _M0MPB3Map15set__with__hashGlAyE(self, key, value, _M0IPC15int645Int64PB4Hash4hash(key));
}
function _M0MPB3Map3MapGllE(arr, capacity) {
  const length = arr.end - arr.start | 0;
  let capacity$2;
  if (capacity === undefined) {
    capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
  } else {
    const _Some = capacity;
    const _capacity = _Some;
    capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
  }
  const m = _M0FPB8new__mapGllE(capacity$2);
  const _bind = arr.end - arr.start | 0;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const e = arr.buf[arr.start + _ | 0];
      _M0MPB3Map3setGllE(m, e._0, e._1);
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return m;
}
function _M0MPB3Map3MapGlRPB5ArrayGlEE(arr, capacity) {
  const length = arr.end - arr.start | 0;
  let capacity$2;
  if (capacity === undefined) {
    capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
  } else {
    const _Some = capacity;
    const _capacity = _Some;
    capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
  }
  const m = _M0FPB8new__mapGllE(capacity$2);
  const _bind = arr.end - arr.start | 0;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const e = arr.buf[arr.start + _ | 0];
      _M0MPB3Map3setGlRPB5ArrayGlEE(m, e._0, e._1);
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return m;
}
function _M0MPB3Map3MapGjbE(arr, capacity) {
  const length = arr.end - arr.start | 0;
  let capacity$2;
  if (capacity === undefined) {
    capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
  } else {
    const _Some = capacity;
    const _capacity = _Some;
    capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
  }
  const m = _M0FPB8new__mapGjbE(capacity$2);
  const _bind = arr.end - arr.start | 0;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const e = arr.buf[arr.start + _ | 0];
      _M0MPB3Map3setGjbE(m, e._0, e._1);
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return m;
}
function _M0MPB3Map3MapGlbE(arr, capacity) {
  const length = arr.end - arr.start | 0;
  let capacity$2;
  if (capacity === undefined) {
    capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
  } else {
    const _Some = capacity;
    const _capacity = _Some;
    capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
  }
  const m = _M0FPB8new__mapGlbE(capacity$2);
  const _bind = arr.end - arr.start | 0;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const e = arr.buf[arr.start + _ | 0];
      _M0MPB3Map3setGlbE(m, e._0, e._1);
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return m;
}
function _M0MPB3Map3MapGlAyE(arr, capacity) {
  const length = arr.end - arr.start | 0;
  let capacity$2;
  if (capacity === undefined) {
    capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
  } else {
    const _Some = capacity;
    const _capacity = _Some;
    capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
  }
  const m = _M0FPB8new__mapGllE(capacity$2);
  const _bind = arr.end - arr.start | 0;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const e = arr.buf[arr.start + _ | 0];
      _M0MPB3Map3setGlAyE(m, e._0, e._1);
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return m;
}
function _M0MPB3Map3getGllE(self, key) {
  const hash = _M0IPC15int645Int64PB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return undefined;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && BigInt.asUintN(64, _entry.key) === BigInt.asUintN(64, key)) {
        return _entry.value;
      }
      if (i > _entry.psl) {
        return undefined;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map3getGlRPB5ArrayGlEE(self, key) {
  const hash = _M0IPC15int645Int64PB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return undefined;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && BigInt.asUintN(64, _entry.key) === BigInt.asUintN(64, key)) {
        return _entry.value;
      }
      if (i > _entry.psl) {
        return undefined;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map3getGlbE(self, key) {
  const hash = _M0IPC15int645Int64PB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return -1;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && BigInt.asUintN(64, _entry.key) === BigInt.asUintN(64, key)) {
        return _entry.value;
      }
      if (i > _entry.psl) {
        return -1;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map3getGlAyE(self, key) {
  const hash = _M0IPC15int645Int64PB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return undefined;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && BigInt.asUintN(64, _entry.key) === BigInt.asUintN(64, key)) {
        return _entry.value;
      }
      if (i > _entry.psl) {
        return undefined;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map8containsGllE(self, key) {
  const hash = _M0IPC15int645Int64PB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return false;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && BigInt.asUintN(64, _entry.key) === BigInt.asUintN(64, key)) {
        return true;
      }
      if (i > _entry.psl) {
        return false;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map8containsGlRPB5ArrayGlEE(self, key) {
  const hash = _M0IPC15int645Int64PB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return false;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && BigInt.asUintN(64, _entry.key) === BigInt.asUintN(64, key)) {
        return true;
      }
      if (i > _entry.psl) {
        return false;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map8containsGjbE(self, key) {
  const hash = _M0IPC14uint4UIntPB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return false;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        return true;
      }
      if (i > _entry.psl) {
        return false;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map8containsGlAyE(self, key) {
  const hash = _M0IPC15int645Int64PB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return false;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && BigInt.asUintN(64, _entry.key) === BigInt.asUintN(64, key)) {
        return true;
      }
      if (i > _entry.psl) {
        return false;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map13remove__entryGllE(self, entry) {
  const _bind = entry.prev;
  if (_bind === -1) {
    self.head = entry.next;
  } else {
    const _tmp = self.entries;
    const _p = _bind >>> 0 < _tmp.length ? _tmp[_bind] : $oob();
    let _tmp$2;
    if (_p === undefined) {
      _tmp$2 = $panic();
    } else {
      const _p$2 = _p;
      _tmp$2 = _p$2;
    }
    _tmp$2.next = entry.next;
  }
  const _bind$2 = entry.next;
  if (_bind$2 === undefined) {
    self.tail = entry.prev;
    return;
  } else {
    const _Some = _bind$2;
    const _next = _Some;
    _next.prev = entry.prev;
    return;
  }
}
function _M0MPB3Map13remove__entryGjbE(self, entry) {
  const _bind = entry.prev;
  if (_bind === -1) {
    self.head = entry.next;
  } else {
    const _tmp = self.entries;
    const _p = _bind >>> 0 < _tmp.length ? _tmp[_bind] : $oob();
    let _tmp$2;
    if (_p === undefined) {
      _tmp$2 = $panic();
    } else {
      const _p$2 = _p;
      _tmp$2 = _p$2;
    }
    _tmp$2.next = entry.next;
  }
  const _bind$2 = entry.next;
  if (_bind$2 === undefined) {
    self.tail = entry.prev;
    return;
  } else {
    const _Some = _bind$2;
    const _next = _Some;
    _next.prev = entry.prev;
    return;
  }
}
function _M0MPB3Map13remove__entryGlbE(self, entry) {
  const _bind = entry.prev;
  if (_bind === -1) {
    self.head = entry.next;
  } else {
    const _tmp = self.entries;
    const _p = _bind >>> 0 < _tmp.length ? _tmp[_bind] : $oob();
    let _tmp$2;
    if (_p === undefined) {
      _tmp$2 = $panic();
    } else {
      const _p$2 = _p;
      _tmp$2 = _p$2;
    }
    _tmp$2.next = entry.next;
  }
  const _bind$2 = entry.next;
  if (_bind$2 === undefined) {
    self.tail = entry.prev;
    return;
  } else {
    const _Some = _bind$2;
    const _next = _Some;
    _next.prev = entry.prev;
    return;
  }
}
function _M0MPB3Map11shift__backGllE(self, idx) {
  let _tmp = idx;
  while (true) {
    const cur = _tmp;
    const next = cur + 1 & self.capacity_mask;
    _L: {
      const _bind = self.entries[next];
      if (_bind === undefined) {
        break _L;
      } else {
        const _Some = _bind;
        const _x = _Some;
        const _x$2 = _x.psl;
        if (_x$2 === 0) {
          break _L;
        } else {
          _x.psl = _x.psl - 1 | 0;
          _M0MPB3Map10set__entryGllE(self, _x, cur);
          _tmp = next;
          continue;
        }
      }
    }
    self.entries[cur] = undefined;
    return;
  }
}
function _M0MPB3Map11shift__backGjbE(self, idx) {
  let _tmp = idx;
  while (true) {
    const cur = _tmp;
    const next = cur + 1 & self.capacity_mask;
    _L: {
      const _bind = self.entries[next];
      if (_bind === undefined) {
        break _L;
      } else {
        const _Some = _bind;
        const _x = _Some;
        const _x$2 = _x.psl;
        if (_x$2 === 0) {
          break _L;
        } else {
          _x.psl = _x.psl - 1 | 0;
          _M0MPB3Map10set__entryGjbE(self, _x, cur);
          _tmp = next;
          continue;
        }
      }
    }
    self.entries[cur] = undefined;
    return;
  }
}
function _M0MPB3Map11shift__backGlbE(self, idx) {
  let _tmp = idx;
  while (true) {
    const cur = _tmp;
    const next = cur + 1 & self.capacity_mask;
    _L: {
      const _bind = self.entries[next];
      if (_bind === undefined) {
        break _L;
      } else {
        const _Some = _bind;
        const _x = _Some;
        const _x$2 = _x.psl;
        if (_x$2 === 0) {
          break _L;
        } else {
          _x.psl = _x.psl - 1 | 0;
          _M0MPB3Map10set__entryGlbE(self, _x, cur);
          _tmp = next;
          continue;
        }
      }
    }
    self.entries[cur] = undefined;
    return;
  }
}
function _M0MPB3Map18remove__with__hashGllE(self, key, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && BigInt.asUintN(64, _entry.key) === BigInt.asUintN(64, key)) {
        _M0MPB3Map13remove__entryGllE(self, _entry);
        _M0MPB3Map11shift__backGllE(self, idx);
        self.size = self.size - 1 | 0;
        return;
      }
      if (i > _entry.psl) {
        return;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map18remove__with__hashGlRPB5ArrayGlEE(self, key, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && BigInt.asUintN(64, _entry.key) === BigInt.asUintN(64, key)) {
        _M0MPB3Map13remove__entryGllE(self, _entry);
        _M0MPB3Map11shift__backGllE(self, idx);
        self.size = self.size - 1 | 0;
        return;
      }
      if (i > _entry.psl) {
        return;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map18remove__with__hashGjbE(self, key, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        _M0MPB3Map13remove__entryGjbE(self, _entry);
        _M0MPB3Map11shift__backGjbE(self, idx);
        self.size = self.size - 1 | 0;
        return;
      }
      if (i > _entry.psl) {
        return;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map18remove__with__hashGlbE(self, key, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && BigInt.asUintN(64, _entry.key) === BigInt.asUintN(64, key)) {
        _M0MPB3Map13remove__entryGlbE(self, _entry);
        _M0MPB3Map11shift__backGlbE(self, idx);
        self.size = self.size - 1 | 0;
        return;
      }
      if (i > _entry.psl) {
        return;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map18remove__with__hashGlAyE(self, key, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && BigInt.asUintN(64, _entry.key) === BigInt.asUintN(64, key)) {
        _M0MPB3Map13remove__entryGllE(self, _entry);
        _M0MPB3Map11shift__backGllE(self, idx);
        self.size = self.size - 1 | 0;
        return;
      }
      if (i > _entry.psl) {
        return;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map6removeGllE(self, key) {
  _M0MPB3Map18remove__with__hashGllE(self, key, _M0IPC15int645Int64PB4Hash4hash(key));
}
function _M0MPB3Map6removeGlRPB5ArrayGlEE(self, key) {
  _M0MPB3Map18remove__with__hashGlRPB5ArrayGlEE(self, key, _M0IPC15int645Int64PB4Hash4hash(key));
}
function _M0MPB3Map6removeGjbE(self, key) {
  _M0MPB3Map18remove__with__hashGjbE(self, key, _M0IPC14uint4UIntPB4Hash4hash(key));
}
function _M0MPB3Map6removeGlbE(self, key) {
  _M0MPB3Map18remove__with__hashGlbE(self, key, _M0IPC15int645Int64PB4Hash4hash(key));
}
function _M0MPB3Map6removeGlAyE(self, key) {
  _M0MPB3Map18remove__with__hashGlAyE(self, key, _M0IPC15int645Int64PB4Hash4hash(key));
}
function _M0MPC15bytes5Bytes4make(len, init) {
  if (len < 0) {
    return $bytes_literal$0;
  }
  return $makebytes(len, init);
}
function _M0MPC13int3Int8to__char(self) {
  _L: {
    if (self >= 0 && self <= 55295) {
      break _L;
    } else {
      if (self >= 57344 && self <= 1114111) {
        break _L;
      } else {
        return -1;
      }
    }
  }
  return self;
}
function _M0IPC15int645Int64PB4Hash4hash(self) {
  return _M0IPC16uint646UInt64PB4Hash4hash(self);
}
function _M0IPC14uint4UIntPB4Hash4hash(self) {
  const acc = (((_M0FPB4seed >>> 0) + (374761393 >>> 0) | 0) >>> 0) + (4 >>> 0) | 0;
  return _M0FPB13finalize__acc(_M0FPB13consume4__acc(acc, self));
}
function _M0IPC16uint646UInt64PB4Hash4hash(self) {
  const acc = (((_M0FPB4seed >>> 0) + (374761393 >>> 0) | 0) >>> 0) + (8 >>> 0) | 0;
  const low = Number(BigInt.asUintN(32, BigInt.asUintN(64, self & 4294967295n))) | 0;
  const high = Number(BigInt.asUintN(32, BigInt.asUintN(64, BigInt.asUintN(64, BigInt.asUintN(64, self) >> BigInt(32 & 63)) & 4294967295n))) | 0;
  const acc$2 = _M0FPB13consume4__acc(acc, low);
  const acc$3 = _M0FPB13consume4__acc(acc$2, high);
  return _M0FPB13finalize__acc(acc$3);
}
function _M0MPC15array5Array4joinGsE(self, separator) {
  return _M0MPC15array9ArrayView4joinGsE(new _M0TPB9ArrayViewGsE(self.buf, 0, self.len), separator);
}
function _M0MP37walkzzz4cann4core15DevicePtrHandle4make(raw) {
  return new _M0TP37walkzzz4cann4core15DevicePtrHandle(raw);
}
function _M0MP37walkzzz4cann4core13ContextHandle4make(raw) {
  return new _M0TP37walkzzz4cann4core13ContextHandle(raw);
}
function _M0MP37walkzzz4cann4core12StreamHandle4make(raw) {
  return new _M0TP37walkzzz4cann4core12StreamHandle(raw);
}
function _M0MP37walkzzz4cann4core15ModelDescHandle4make(raw) {
  return new _M0TP37walkzzz4cann4core15ModelDescHandle(raw);
}
function _M0MP37walkzzz4cann4core13DatasetHandle4make(raw) {
  return new _M0TP37walkzzz4cann4core13DatasetHandle(raw);
}
function _M0MP37walkzzz4cann4core16DataBufferHandle4make(raw) {
  return new _M0TP37walkzzz4cann4core16DataBufferHandle(raw);
}
function _M0MP37walkzzz4cann4core5DType7to__acl(self) {
  switch (self) {
    case 0: {
      return 0;
    }
    case 1: {
      return 1;
    }
    case 4: {
      return 2;
    }
    case 6: {
      return 3;
    }
    case 8: {
      return 4;
    }
    case 5: {
      return 6;
    }
    case 9: {
      return 7;
    }
    case 10: {
      return 8;
    }
    case 7: {
      return 9;
    }
    case 11: {
      return 10;
    }
    case 3: {
      return 11;
    }
    case 12: {
      return 12;
    }
    default: {
      return 27;
    }
  }
}
function _M0MP37walkzzz4cann4core5DType13element__size(self) {
  switch (self) {
    case 0: {
      return 4;
    }
    case 6: {
      return 4;
    }
    case 10: {
      return 4;
    }
    case 1: {
      return 2;
    }
    case 2: {
      return 2;
    }
    case 5: {
      return 2;
    }
    case 9: {
      return 2;
    }
    case 4: {
      return 1;
    }
    case 8: {
      return 1;
    }
    case 12: {
      return 1;
    }
    case 3: {
      return 8;
    }
    case 7: {
      return 8;
    }
    default: {
      return 8;
    }
  }
}
function _M0FP37walkzzz4cann4core10check__acl(status) {
  if (status !== 0) {
    return new _M0DTPC16result6ResultGuRP37walkzzz4cann4core9CannErrorE3Err(new _M0DTPC15error5Error44walkzzz_2fcann_2fcore_2eCannError_2eAclError(status));
  } else {
    return new _M0DTPC16result6ResultGuRP37walkzzz4cann4core9CannErrorE2Ok(undefined);
  }
}
function _M0FP37walkzzz4cann4core22raise__invalid__tensor(message) {
  return new _M0DTPC16result6ResultGuRP37walkzzz4cann4core9CannErrorE3Err(new _M0DTPC15error5Error49walkzzz_2fcann_2fcore_2eCannError_2eInvalidTensor(message));
}
function _M0FP37walkzzz4cann4core21raise__invalid__state(message) {
  return new _M0DTPC16result6ResultGuRP37walkzzz4cann4core9CannErrorE3Err(new _M0DTPC15error5Error48walkzzz_2fcann_2fcore_2eCannError_2eInvalidState(message));
}
function _M0FP37walkzzz4cann4core20describe__acl__error(code) {
  switch (code) {
    case 100000: {
      return "参数无效";
    }
    case 100001: {
      return "尚未初始化";
    }
    case 100002: {
      return "重复初始化";
    }
    case 100003: {
      return "文件无效";
    }
    case 100004: {
      return "写文件失败";
    }
    case 100007: {
      return "文件缺少属性";
    }
    case 100008: {
      return "文件属性无效";
    }
    case 100011: {
      return "无效的模型 id";
    }
    case 100017: {
      return "模型输入不匹配";
    }
    case 100018: {
      return "模型输出不匹配";
    }
    case 100037: {
      return "重复执行 aclFinalize";
    }
    case 200000: {
      return "内存分配失败";
    }
    case 200001: {
      return "API 不支持";
    }
    case 200002: {
      return "无效的设备";
    }
    case 200003: {
      return "内存地址未对齐";
    }
    case 200004: {
      return "资源不匹配";
    }
    case 200005: {
      return "无效的资源句柄";
    }
    case 300000: {
      return "存储超限";
    }
    case 500000: {
      return "内部错误";
    }
    case 500001: {
      return "通用失败";
    }
    default: {
      return `未知错误码 ${_M0MPC13int3Int18to__string_2einner(code, 10)}`;
    }
  }
}
function _M0FP37walkzzz4cann4core15describe__error(err) {
  switch (err.$tag) {
    case 3: {
      const _AclError = err;
      const _code = _AclError._0;
      return `ACL 错误 ${_M0MPC13int3Int18to__string_2einner(_code, 10)}: ${_M0FP37walkzzz4cann4core20describe__acl__error(_code)}`;
    }
    case 2: {
      const _InvalidShape = err;
      const _message = _InvalidShape._0;
      return `无效形状: ${_message}`;
    }
    case 1: {
      const _InvalidTensor = err;
      const _message$2 = _InvalidTensor._0;
      return `无效张量: ${_message$2}`;
    }
    default: {
      const _InvalidState = err;
      const _message$3 = _InvalidState._0;
      return `无效状态: ${_message$3}`;
    }
  }
}
function _M0MP37walkzzz4cann4mock10MockAclApi3new() {
  const _bind = [];
  const _tmp = _M0MPB3Map3MapGlbE(new _M0TPB9ArrayViewGUlbEE(_bind, 0, 0), undefined);
  const _bind$2 = [];
  const _tmp$2 = _M0MPB3Map3MapGlAyE(new _M0TPB9ArrayViewGUlAyEE(_bind$2, 0, 0), undefined);
  const _bind$3 = [];
  const _tmp$3 = _M0MPB3Map3MapGjbE(new _M0TPB9ArrayViewGUjbEE(_bind$3, 0, 0), undefined);
  const _bind$4 = [];
  const _tmp$4 = _M0MPB3Map3MapGlRPB5ArrayGlEE(new _M0TPB9ArrayViewGUlRPB5ArrayGlEEE(_bind$4, 0, 0), undefined);
  const _bind$5 = [];
  const _tmp$5 = _M0MPB3Map3MapGllE(new _M0TPB9ArrayViewGUllEE(_bind$5, 0, 0), undefined);
  const _bind$6 = [];
  return new _M0TP37walkzzz4cann4mock10MockAclApi(0, 1, -1, 4096n, 1n, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, _tmp, _tmp$2, _tmp$3, _tmp$4, _tmp$5, _M0MPB3Map3MapGllE(new _M0TPB9ArrayViewGUllEE(_bind$6, 0, 0), undefined));
}
function _M0MP37walkzzz4cann4mock10MockAclApi10take__fail(self) {
  self.call_count = self.call_count + 1 | 0;
  const code = self.fail_next;
  self.fail_next = 0;
  if (self.fail_at !== 0 && self.call_count === self.fail_at) {
    return 200000;
  }
  return code;
}
function _M0MP37walkzzz4cann4mock10MockAclApi12desc__filled(self, desc) {
  const _bind = _M0MPB3Map3getGlbE(self.descs_ready, desc.raw);
  return _bind === -1 ? false : _bind;
}
function _M0FP37walkzzz4cann4mock15mock__copy__len(dst_size, dst_len, src_len) {
  let bounds_buf = [Number(BigInt.asIntN(32, dst_size)) | 0, dst_len, src_len, Number(BigInt.asIntN(32, 16n)) | 0];
  let bounds_len = 4;
  let n = Number(BigInt.asIntN(32, 16n)) | 0;
  const _bind = bounds_len;
  const _bind$2 = bounds_buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const bound = _bind$2[_];
      if (bound < n) {
        n = bound;
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return n;
}
function _M0MP37walkzzz4cann4mock10MockAclApi13run__identity(self, input, output) {
  const ins = _M0MPB3Map3getGlRPB5ArrayGlEE(self.dataset_buffers, input.raw);
  const outs = _M0MPB3Map3getGlRPB5ArrayGlEE(self.dataset_buffers, output.raw);
  if (ins === undefined) {
    return 200005;
  } else {
    const _Some = ins;
    const _ins = _Some;
    if (outs === undefined) {
      return 200005;
    } else {
      const _Some$2 = outs;
      const _outs = _Some$2;
      if (_ins.len === 0 || _outs.len === 0) {
        return 100017;
      }
      const _tmp = self.buffer_ptrs;
      if (0 >= _ins.len) {
        $panic();
      }
      const _bind = _M0MPB3Map3getGllE(_tmp, _ins.buf[0]);
      const _tmp$2 = self.buffer_ptrs;
      if (0 >= _outs.len) {
        $panic();
      }
      const _bind$2 = _M0MPB3Map3getGllE(_tmp$2, _outs.buf[0]);
      const _tmp$3 = self.buffer_sizes;
      if (0 >= _outs.len) {
        $panic();
      }
      const _bind$3 = _M0MPB3Map3getGllE(_tmp$3, _outs.buf[0]);
      if (_bind === undefined) {
        return 200005;
      } else {
        const _Some$3 = _bind;
        const _src_ptr = _Some$3;
        if (_bind$2 === undefined) {
          return 200005;
        } else {
          const _Some$4 = _bind$2;
          const _dst_ptr = _Some$4;
          if (_bind$3 === undefined) {
            return 200005;
          } else {
            const _Some$5 = _bind$3;
            const _dst_size = _Some$5;
            const _bind$4 = _M0MPB3Map3getGlAyE(self.device_memory, _src_ptr);
            const _bind$5 = _M0MPB3Map3getGlAyE(self.device_memory, _dst_ptr);
            if (_bind$4 === undefined) {
              return 200005;
            } else {
              const _Some$6 = _bind$4;
              const _src = _Some$6;
              if (_bind$5 === undefined) {
                return 200005;
              } else {
                const _Some$7 = _bind$5;
                const _dst = _Some$7;
                const n = _M0FP37walkzzz4cann4mock15mock__copy__len(_dst_size, _dst.length, _src.length);
                let _tmp$4 = 0;
                while (true) {
                  const i = _tmp$4;
                  if (i < n) {
                    if (i >>> 0 < _dst.length) {
                      _dst[i] = i >>> 0 < _src.length ? _src[i] : $oob();
                    } else {
                      $oob();
                    }
                    _tmp$4 = i + 1 | 0;
                    continue;
                  } else {
                    break;
                  }
                }
                return 0;
              }
            }
          }
        }
      }
    }
  }
}
function _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi9acl__init(self, config_path) {
  self.init_calls = self.init_calls + 1 | 0;
  return _M0MP37walkzzz4cann4mock10MockAclApi10take__fail(self);
}
function _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi13acl__finalize(self) {
  self.finalize_calls = self.finalize_calls + 1 | 0;
  return _M0MP37walkzzz4cann4mock10MockAclApi10take__fail(self);
}
function _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi18aclrt__set__device(self, device_id) {
  const status = _M0MP37walkzzz4cann4mock10MockAclApi10take__fail(self);
  if (status !== 0) {
    return status;
  }
  if (device_id >= 0 && device_id < self.device_count) {
    self.current_device = device_id;
    return 0;
  } else {
    return 200002;
  }
}
function _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi20aclrt__reset__device(self, device_id) {
  const status = _M0MP37walkzzz4cann4mock10MockAclApi10take__fail(self);
  if (status !== 0) {
    return status;
  }
  if (device_id === self.current_device) {
    self.current_device = -1;
  }
  return 0;
}
function _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi22aclrt__create__context(self, device_id) {
  const status = _M0MP37walkzzz4cann4mock10MockAclApi10take__fail(self);
  if (status !== 0) {
    return { _0: status, _1: _M0MP37walkzzz4cann4core13ContextHandle4make(0n) };
  }
  self.live_contexts = self.live_contexts + 1 | 0;
  return { _0: 0, _1: _M0MP37walkzzz4cann4core13ContextHandle4make(1n) };
}
function _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi23aclrt__destroy__context(self, context) {
  const status = _M0MP37walkzzz4cann4mock10MockAclApi10take__fail(self);
  if (status === 0 && self.live_contexts > 0) {
    self.live_contexts = self.live_contexts - 1 | 0;
  }
  return status;
}
function _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi21aclrt__create__stream(self) {
  const status = _M0MP37walkzzz4cann4mock10MockAclApi10take__fail(self);
  if (status !== 0) {
    return { _0: status, _1: _M0MP37walkzzz4cann4core12StreamHandle4make(0n) };
  }
  self.live_streams = self.live_streams + 1 | 0;
  return { _0: 0, _1: _M0MP37walkzzz4cann4core12StreamHandle4make(1n) };
}
function _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi22aclrt__destroy__stream(self, stream) {
  const status = _M0MP37walkzzz4cann4mock10MockAclApi10take__fail(self);
  if (status === 0 && self.live_streams > 0) {
    self.live_streams = self.live_streams - 1 | 0;
  }
  return status;
}
function _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi26aclrt__synchronize__stream(self, stream) {
  const status = _M0MP37walkzzz4cann4mock10MockAclApi10take__fail(self);
  if (status === 0 && self.live_streams > 0) {
    self.live_streams = self.live_streams - 1 | 0;
  }
  return status;
}
function _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi13aclrt__malloc(self, size, policy) {
  const status = _M0MP37walkzzz4cann4mock10MockAclApi10take__fail(self);
  if (status !== 0) {
    return { _0: status, _1: _M0MP37walkzzz4cann4core15DevicePtrHandle4make(0n) };
  }
  const _p = self.next_ptr;
  self.next_ptr = BigInt.asUintN(64, BigInt.asUintN(64, self.next_ptr + 16n) + size);
  const ptr = _p;
  self.live_allocs = self.live_allocs + 1 | 0;
  _M0MPB3Map3setGlAyE(self.device_memory, ptr, $makebytes(Number(BigInt.asIntN(32, size)) | 0, 205));
  return { _0: 0, _1: _M0MP37walkzzz4cann4core15DevicePtrHandle4make(ptr) };
}
function _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi11aclrt__free(self, dev_ptr) {
  const status = _M0MP37walkzzz4cann4mock10MockAclApi10take__fail(self);
  if (status !== 0) {
    return status;
  }
  if (_M0MPB3Map8containsGlAyE(self.device_memory, dev_ptr.raw)) {
    _M0MPB3Map6removeGlAyE(self.device_memory, dev_ptr.raw);
    if (self.live_allocs > 0) {
      self.live_allocs = self.live_allocs - 1 | 0;
    }
    return 0;
  } else {
    return 200005;
  }
}
function _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi18aclrt__memcpy__h2d(self, dst, dest_max, src, count) {
  const status = _M0MP37walkzzz4cann4mock10MockAclApi10take__fail(self);
  if (status !== 0) {
    return status;
  }
  const _bind = _M0MPB3Map3getGlAyE(self.device_memory, dst.raw);
  if (_bind === undefined) {
    return 200005;
  } else {
    const _Some = _bind;
    const _buf = _Some;
    if ((Number(BigInt.asIntN(32, count)) | 0) > (Number(BigInt.asIntN(32, dest_max)) | 0)) {
      return 100000;
    }
    if ((Number(BigInt.asIntN(32, count)) | 0) > _buf.length || (Number(BigInt.asIntN(32, count)) | 0) > src.length) {
      return 100000;
    }
    const _bind$2 = Number(BigInt.asIntN(32, count)) | 0;
    let _tmp = 0;
    while (true) {
      const i = _tmp;
      if (i < _bind$2) {
        if (i >>> 0 < _buf.length) {
          _buf[i] = i >>> 0 < src.length ? src[i] : $oob();
        } else {
          $oob();
        }
        _tmp = i + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return 0;
  }
}
function _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi18aclrt__memcpy__d2h(self, src, count) {
  const status = _M0MP37walkzzz4cann4mock10MockAclApi10take__fail(self);
  if (status !== 0) {
    return { _0: status, _1: _M0MPC15bytes5Bytes4make(0, 0) };
  }
  const _bind = _M0MPB3Map3getGlAyE(self.device_memory, src.raw);
  if (_bind === undefined) {
    return { _0: 200005, _1: _M0MPC15bytes5Bytes4make(0, 0) };
  } else {
    const _Some = _bind;
    const _buf = _Some;
    if ((Number(BigInt.asIntN(32, count)) | 0) > _buf.length) {
      return { _0: 100000, _1: _M0MPC15bytes5Bytes4make(0, 0) };
    }
    const _p = Number(BigInt.asIntN(32, count)) | 0;
    let out;
    let _p$2;
    _L: {
      _L$2: {
        if (_p <= 0) {
          _p$2 = $bytes_literal$0;
          break _L$2;
        }
        const _p$3 = $makebytes(_p, 0 >>> 0 < _buf.length ? _buf[0] : $oob());
        let _tmp = 1;
        while (true) {
          const _p$4 = _tmp;
          if (_p$4 < _p) {
            if (_p$4 >>> 0 < _p$3.length) {
              _p$3[_p$4] = _p$4 >>> 0 < _buf.length ? _buf[_p$4] : $oob();
            } else {
              $oob();
            }
            _tmp = _p$4 + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        out = _p$3;
        break _L;
      }
      out = _p$2;
    }
    return { _0: 0, _1: out };
  }
}
function _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi13aclrt__memset(self, dev_ptr, max_count, value, count) {
  const status = _M0MP37walkzzz4cann4mock10MockAclApi10take__fail(self);
  if (status !== 0) {
    return status;
  }
  const _bind = _M0MPB3Map3getGlAyE(self.device_memory, dev_ptr.raw);
  if (_bind === undefined) {
    return 200005;
  } else {
    const _Some = _bind;
    const _buf = _Some;
    if ((Number(BigInt.asIntN(32, count)) | 0) > (Number(BigInt.asIntN(32, max_count)) | 0) || (Number(BigInt.asIntN(32, count)) | 0) > _buf.length) {
      return 100000;
    }
    const _bind$2 = Number(BigInt.asIntN(32, count)) | 0;
    let _tmp = 0;
    while (true) {
      const i = _tmp;
      if (i < _bind$2) {
        if (i >>> 0 < _buf.length) {
          _buf[i] = value & 255;
        } else {
          $oob();
        }
        _tmp = i + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return 0;
  }
}
function _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi24aclmdl__load__from__file(self, model_path) {
  const status = _M0MP37walkzzz4cann4mock10MockAclApi10take__fail(self);
  if (status !== 0) {
    return { _0: status, _1: 0 };
  }
  const model_id = self.next_model_id;
  self.next_model_id = (self.next_model_id >>> 0) + (1 >>> 0) | 0;
  _M0MPB3Map3setGjbE(self.loaded_models, model_id, true);
  self.live_models = self.live_models + 1 | 0;
  return { _0: 0, _1: model_id };
}
function _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi14aclmdl__unload(self, model_id) {
  const status = _M0MP37walkzzz4cann4mock10MockAclApi10take__fail(self);
  if (status !== 0) {
    return status;
  }
  if (_M0MPB3Map8containsGjbE(self.loaded_models, model_id)) {
    _M0MPB3Map6removeGjbE(self.loaded_models, model_id);
    if (self.live_models > 0) {
      self.live_models = self.live_models - 1 | 0;
    }
    return 0;
  } else {
    return 100011;
  }
}
function _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi20aclmdl__create__desc(self) {
  const _p = self.next_id;
  self.next_id = BigInt.asUintN(64, self.next_id + 1n);
  const id = _p;
  _M0MPB3Map3setGlbE(self.descs_ready, id, false);
  return _M0MP37walkzzz4cann4core15ModelDescHandle4make(id);
}
function _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi21aclmdl__destroy__desc(self, desc) {
  const status = _M0MP37walkzzz4cann4mock10MockAclApi10take__fail(self);
  if (status !== 0) {
    return status;
  }
  _M0MPB3Map6removeGlbE(self.descs_ready, desc.raw);
  return 0;
}
function _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi17aclmdl__get__desc(self, desc, model_id) {
  const status = _M0MP37walkzzz4cann4mock10MockAclApi10take__fail(self);
  if (status !== 0) {
    return status;
  }
  if (_M0MPB3Map8containsGjbE(self.loaded_models, model_id)) {
    _M0MPB3Map3setGlbE(self.descs_ready, desc.raw, true);
    return 0;
  } else {
    return 100011;
  }
}
function _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi24aclmdl__get__num__inputs(self, desc) {
  return _M0MP37walkzzz4cann4mock10MockAclApi12desc__filled(self, desc) ? 1n : 0n;
}
function _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi25aclmdl__get__num__outputs(self, desc) {
  return _M0MP37walkzzz4cann4mock10MockAclApi12desc__filled(self, desc) ? 1n : 0n;
}
function _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi35aclmdl__get__input__size__by__index(self, desc, index) {
  return _M0MP37walkzzz4cann4mock10MockAclApi12desc__filled(self, desc) && BigInt.asUintN(64, index) === BigInt.asUintN(64, 0n) ? 16n : 0n;
}
function _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi36aclmdl__get__output__size__by__index(self, desc, index) {
  return _M0MP37walkzzz4cann4mock10MockAclApi12desc__filled(self, desc) && BigInt.asUintN(64, index) === BigInt.asUintN(64, 0n) ? 16n : 0n;
}
function _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi24aclmdl__get__input__dims(self, desc, index) {
  const status = _M0MP37walkzzz4cann4mock10MockAclApi10take__fail(self);
  if (status !== 0) {
    return { _0: status, _1: new _M0TPB5ArrayGlE([], 0) };
  }
  return !_M0MP37walkzzz4cann4mock10MockAclApi12desc__filled(self, desc) ? { _0: 100000, _1: new _M0TPB5ArrayGlE([], 0) } : BigInt.asUintN(64, index) === BigInt.asUintN(64, 0n) ? { _0: 0, _1: new _M0TPB5ArrayGlE([1n, 4n], 2) } : { _0: 100000, _1: new _M0TPB5ArrayGlE([], 0) };
}
function _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi25aclmdl__get__output__dims(self, desc, index) {
  const status = _M0MP37walkzzz4cann4mock10MockAclApi10take__fail(self);
  if (status !== 0) {
    return { _0: status, _1: new _M0TPB5ArrayGlE([], 0) };
  }
  return !_M0MP37walkzzz4cann4mock10MockAclApi12desc__filled(self, desc) ? { _0: 100000, _1: new _M0TPB5ArrayGlE([], 0) } : BigInt.asUintN(64, index) === BigInt.asUintN(64, 0n) ? { _0: 0, _1: new _M0TPB5ArrayGlE([1n, 4n], 2) } : { _0: 100000, _1: new _M0TPB5ArrayGlE([], 0) };
}
function _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi30aclmdl__get__input__data__type(self, desc, index) {
  return _M0MP37walkzzz4cann4mock10MockAclApi12desc__filled(self, desc) ? 0 : 100000;
}
function _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi31aclmdl__get__output__data__type(self, desc, index) {
  return _M0MP37walkzzz4cann4mock10MockAclApi12desc__filled(self, desc) ? 0 : 100000;
}
function _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi23aclmdl__create__dataset(self) {
  const _p = self.next_id;
  self.next_id = BigInt.asUintN(64, self.next_id + 1n);
  const id = _p;
  _M0MPB3Map3setGlRPB5ArrayGlEE(self.dataset_buffers, id, new _M0TPB5ArrayGlE([], 0));
  self.live_datasets = self.live_datasets + 1 | 0;
  return _M0MP37walkzzz4cann4core13DatasetHandle4make(id);
}
function _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi24aclmdl__destroy__dataset(self, dataset) {
  const status = _M0MP37walkzzz4cann4mock10MockAclApi10take__fail(self);
  if (status !== 0) {
    return status;
  }
  if (_M0MPB3Map8containsGlRPB5ArrayGlEE(self.dataset_buffers, dataset.raw)) {
    _M0MPB3Map6removeGlRPB5ArrayGlEE(self.dataset_buffers, dataset.raw);
    if (self.live_datasets > 0) {
      self.live_datasets = self.live_datasets - 1 | 0;
    }
    return 0;
  } else {
    return 200005;
  }
}
function _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi28aclmdl__add__dataset__buffer(self, dataset, data_buffer) {
  const status = _M0MP37walkzzz4cann4mock10MockAclApi10take__fail(self);
  if (status !== 0) {
    return status;
  }
  const _bind = _M0MPB3Map3getGlRPB5ArrayGlEE(self.dataset_buffers, dataset.raw);
  if (_bind === undefined) {
    return 200005;
  } else {
    const _Some = _bind;
    const _list = _Some;
    _M0MPC15array5Array4pushGlE(_list, data_buffer.raw);
    return 0;
  }
}
function _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi25acl__create__data__buffer(self, data, size) {
  const _p = self.next_id;
  self.next_id = BigInt.asUintN(64, self.next_id + 1n);
  const id = _p;
  _M0MPB3Map3setGllE(self.buffer_ptrs, id, data.raw);
  _M0MPB3Map3setGllE(self.buffer_sizes, id, size);
  self.live_buffers = self.live_buffers + 1 | 0;
  return _M0MP37walkzzz4cann4core16DataBufferHandle4make(id);
}
function _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi26acl__destroy__data__buffer(self, data_buffer) {
  const status = _M0MP37walkzzz4cann4mock10MockAclApi10take__fail(self);
  if (status !== 0) {
    return status;
  }
  if (_M0MPB3Map8containsGllE(self.buffer_ptrs, data_buffer.raw)) {
    _M0MPB3Map6removeGllE(self.buffer_ptrs, data_buffer.raw);
    _M0MPB3Map6removeGllE(self.buffer_sizes, data_buffer.raw);
    if (self.live_buffers > 0) {
      self.live_buffers = self.live_buffers - 1 | 0;
    }
    return 0;
  } else {
    return 200005;
  }
}
function _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi15aclmdl__execute(self, model_id, input, output) {
  const status = _M0MP37walkzzz4cann4mock10MockAclApi10take__fail(self);
  if (status !== 0) {
    return status;
  }
  if (!_M0MPB3Map8containsGjbE(self.loaded_models, model_id)) {
    return 100011;
  }
  return _M0MP37walkzzz4cann4mock10MockAclApi13run__identity(self, input, output);
}
function _M0MP37walkzzz4cann7runtime5Model10from__descGRP37walkzzz4cann4mock10MockAclApiE(api, model_id, desc) {
  const num_inputs = _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi24aclmdl__get__num__inputs(api, desc);
  const num_outputs = _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi25aclmdl__get__num__outputs(api, desc);
  if (BigInt.asIntN(64, num_inputs) < BigInt.asIntN(64, 0n) || BigInt.asIntN(64, num_outputs) < BigInt.asIntN(64, 0n)) {
    const _bind = _M0FP37walkzzz4cann4core21raise__invalid__state("模型输入/输出数量非法");
    if (_bind.$tag === 1) {
      const _ok = _bind;
      _ok._0;
    } else {
      return _bind;
    }
  }
  const input_sizes = new _M0TPB5ArrayGmE([], 0);
  const input_dims = new _M0TPB5ArrayGRPB5ArrayGlEE([], 0);
  const input_dtypes = new _M0TPB5ArrayGiE([], 0);
  let _tmp = _M0MP37walkzzz4cann7runtime5Model10from__descN7_2abindS1297GRP37walkzzz4cann4mock10MockAclApiE;
  while (true) {
    const i = _tmp;
    if (BigInt.asIntN(64, i) < BigInt.asIntN(64, num_inputs)) {
      const _bind = _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi24aclmdl__get__input__dims(api, desc, i);
      const _dims_status = _bind._0;
      const _dims = _bind._1;
      const _bind$2 = _M0FP37walkzzz4cann4core10check__acl(_dims_status);
      if (_bind$2.$tag === 1) {
        const _ok = _bind$2;
        _ok._0;
      } else {
        return _bind$2;
      }
      _M0MPC15array5Array4pushGlE(input_dims, _dims);
      _M0MPC15array5Array4pushGlE(input_sizes, _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi35aclmdl__get__input__size__by__index(api, desc, i));
      _M0MPC15array5Array4pushGiE(input_dtypes, _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi30aclmdl__get__input__data__type(api, desc, i));
      _tmp = BigInt.asUintN(64, i + 1n);
      continue;
    } else {
      break;
    }
  }
  const output_sizes = new _M0TPB5ArrayGmE([], 0);
  const output_dims = new _M0TPB5ArrayGRPB5ArrayGlEE([], 0);
  const output_dtypes = new _M0TPB5ArrayGiE([], 0);
  let _tmp$2 = _M0MP37walkzzz4cann7runtime5Model10from__descN7_2abindS1298GRP37walkzzz4cann4mock10MockAclApiE;
  while (true) {
    const i = _tmp$2;
    if (BigInt.asIntN(64, i) < BigInt.asIntN(64, num_outputs)) {
      const _bind = _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi25aclmdl__get__output__dims(api, desc, i);
      const _dims_status = _bind._0;
      const _dims = _bind._1;
      const _bind$2 = _M0FP37walkzzz4cann4core10check__acl(_dims_status);
      if (_bind$2.$tag === 1) {
        const _ok = _bind$2;
        _ok._0;
      } else {
        return _bind$2;
      }
      _M0MPC15array5Array4pushGlE(output_dims, _dims);
      _M0MPC15array5Array4pushGlE(output_sizes, _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi36aclmdl__get__output__size__by__index(api, desc, i));
      _M0MPC15array5Array4pushGiE(output_dtypes, _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi31aclmdl__get__output__data__type(api, desc, i));
      _tmp$2 = BigInt.asUintN(64, i + 1n);
      continue;
    } else {
      break;
    }
  }
  return new _M0DTPC16result6ResultGRP37walkzzz4cann7runtime5ModelGRP37walkzzz4cann4mock10MockAclApiERP37walkzzz4cann4core9CannErrorE2Ok(new _M0TP37walkzzz4cann7runtime5ModelGRP37walkzzz4cann4mock10MockAclApiE(api, model_id, desc, input_sizes, output_sizes, input_dims, output_dims, input_dtypes, output_dtypes));
}
function _M0MP37walkzzz4cann7runtime5Model4loadGRP37walkzzz4cann4mock10MockAclApiE(cann, model_path) {
  const api = cann.api;
  const _bind = _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi24aclmdl__load__from__file(api, model_path);
  const _load_status = _bind._0;
  const _model_id = _bind._1;
  const _bind$2 = _M0FP37walkzzz4cann4core10check__acl(_load_status);
  if (_bind$2.$tag === 1) {
    const _ok = _bind$2;
    _ok._0;
  } else {
    return _bind$2;
  }
  const desc = _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi20aclmdl__create__desc(api);
  let _err;
  _L: {
    const _bind$3 = _M0FP37walkzzz4cann4core10check__acl(_M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi17aclmdl__get__desc(api, desc, _model_id));
    if (_bind$3.$tag === 1) {
      const _ok = _bind$3;
      _ok._0;
    } else {
      const _err$2 = _bind$3;
      _err = _err$2._0;
      break _L;
    }
    const _bind$4 = _M0MP37walkzzz4cann7runtime5Model10from__descGRP37walkzzz4cann4mock10MockAclApiE(api, _model_id, desc);
    let _tmp;
    if (_bind$4.$tag === 1) {
      const _ok = _bind$4;
      _tmp = _ok._0;
    } else {
      const _err$2 = _bind$4;
      _err = _err$2._0;
      break _L;
    }
    return new _M0DTPC16result6ResultGRP37walkzzz4cann7runtime5ModelGRP37walkzzz4cann4mock10MockAclApiERP37walkzzz4cann4core9CannErrorE2Ok(_tmp);
  }
  _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi21aclmdl__destroy__desc(api, desc);
  _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi14aclmdl__unload(api, _model_id);
  return new _M0DTPC16result6ResultGRP37walkzzz4cann7runtime5ModelGRP37walkzzz4cann4mock10MockAclApiERP37walkzzz4cann4core9CannErrorE3Err(_err);
}
function _M0MP37walkzzz4cann7runtime5Model6unloadGRP37walkzzz4cann4mock10MockAclApiE(self) {
  let first = 0;
  const desc_status = _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi21aclmdl__destroy__desc(self.api, self.desc);
  if (desc_status !== 0) {
    first = desc_status;
  }
  const unload_status = _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi14aclmdl__unload(self.api, self.model_id);
  if (unload_status !== 0 && first === 0) {
    first = unload_status;
  }
  return _M0FP37walkzzz4cann4core10check__acl(first);
}
function _M0MP37walkzzz4cann7runtime5Model18cleanup__executionGRP37walkzzz4cann4mock10MockAclApiE(api, datasets, data_buffers, dev_ptrs) {
  let first = 0;
  const _bind = datasets.len;
  const _bind$2 = datasets.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const dataset = _bind$2[_];
      const status = _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi24aclmdl__destroy__dataset(api, dataset);
      if (status !== 0 && first === 0) {
        first = status;
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _bind$3 = data_buffers.len;
  const _bind$4 = data_buffers.buf;
  let _tmp$2 = 0;
  while (true) {
    const _ = _tmp$2;
    if (_ < _bind$3) {
      const data_buffer = _bind$4[_];
      const status = _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi26acl__destroy__data__buffer(api, data_buffer);
      if (status !== 0 && first === 0) {
        first = status;
      }
      _tmp$2 = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _bind$5 = dev_ptrs.len;
  const _bind$6 = dev_ptrs.buf;
  let _tmp$3 = 0;
  while (true) {
    const _ = _tmp$3;
    if (_ < _bind$5) {
      const dev_ptr = _bind$6[_];
      const status = _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi11aclrt__free(api, dev_ptr);
      if (status !== 0 && first === 0) {
        first = status;
      }
      _tmp$3 = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return first;
}
function _M0MP37walkzzz4cann7runtime5Model7executeGRP37walkzzz4cann4mock10MockAclApiE(self, cann, inputs) {
  const api = cann.api;
  if (cann.closed) {
    const _bind = _M0FP37walkzzz4cann4core21raise__invalid__state("会话已关闭，不能执行推理");
    if (_bind.$tag === 1) {
      const _ok = _bind;
      _ok._0;
    } else {
      return _bind;
    }
  }
  if (inputs.len !== self.input_sizes.len) {
    const _bind = _M0FP37walkzzz4cann4core21raise__invalid__state(`期望 ${_M0MPC13int3Int18to__string_2einner(self.input_sizes.len, 10)} 个输入，实际 ${_M0MPC13int3Int18to__string_2einner(inputs.len, 10)}`);
    if (_bind.$tag === 1) {
      const _ok = _bind;
      _ok._0;
    } else {
      return _bind;
    }
  }
  const _bind = inputs.len;
  const _bind$2 = inputs.buf;
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < _bind) {
      const input = _bind$2[i];
      const _tmp$2 = BigInt.asUintN(64, BigInt(input.length));
      const _bind$3 = self.input_sizes;
      if (i < 0 || i >= _bind$3.len) {
        $panic();
      }
      if (BigInt.asIntN(64, _tmp$2) > BigInt.asIntN(64, _bind$3.buf[i])) {
        const _tmp$3 = _M0MPC13int3Int18to__string_2einner(i, 10);
        const _bind$4 = self.input_sizes;
        if (i < 0 || i >= _bind$4.len) {
          $panic();
        }
        const _bind$5 = _M0FP37walkzzz4cann4core22raise__invalid__tensor(`第 ${_tmp$3} 个输入过大: 期望不超过 ${_M0MPC15int645Int6418to__string_2einner(_bind$4.buf[i], 10)} 字节，实际 ${_M0MPC15int645Int6418to__string_2einner(BigInt.asUintN(64, BigInt(input.length)), 10)} 字节`);
        if (_bind$5.$tag === 1) {
          const _ok = _bind$5;
          _ok._0;
        } else {
          return _bind$5;
        }
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const datasets = new _M0TPB5ArrayGRP37walkzzz4cann4core13DatasetHandleE([], 0);
  const data_buffers = new _M0TPB5ArrayGRP37walkzzz4cann4core16DataBufferHandleE([], 0);
  const dev_ptrs = new _M0TPB5ArrayGRP37walkzzz4cann4core15DevicePtrHandleE([], 0);
  const outputs = new _M0TPB5ArrayGzE([], 0);
  let _err;
  _L: {
    const input_dataset = _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi23aclmdl__create__dataset(api);
    _M0MPC15array5Array4pushGlE(datasets, input_dataset);
    const _bind$3 = inputs.len;
    const _bind$4 = inputs.buf;
    let _tmp$2 = 0;
    while (true) {
      const i = _tmp$2;
      if (i < _bind$3) {
        const input = _bind$4[i];
        const _bind$5 = self.input_sizes;
        if (i < 0 || i >= _bind$5.len) {
          $panic();
        }
        const _bind$6 = _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi13aclrt__malloc(api, _bind$5.buf[i], 0);
        const _malloc_status = _bind$6._0;
        const _dev_ptr = _bind$6._1;
        const _bind$7 = _M0FP37walkzzz4cann4core10check__acl(_malloc_status);
        if (_bind$7.$tag === 1) {
          const _ok = _bind$7;
          _ok._0;
        } else {
          const _err$2 = _bind$7;
          _err = _err$2._0;
          break _L;
        }
        _M0MPC15array5Array4pushGlE(dev_ptrs, _dev_ptr);
        const _bind$8 = self.input_sizes;
        if (i < 0 || i >= _bind$8.len) {
          $panic();
        }
        const _tmp$3 = _bind$8.buf[i];
        const _bind$9 = self.input_sizes;
        if (i < 0 || i >= _bind$9.len) {
          $panic();
        }
        const _bind$10 = _M0FP37walkzzz4cann4core10check__acl(_M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi13aclrt__memset(api, _dev_ptr, _tmp$3, 0, _bind$9.buf[i]));
        if (_bind$10.$tag === 1) {
          const _ok = _bind$10;
          _ok._0;
        } else {
          const _err$2 = _bind$10;
          _err = _err$2._0;
          break _L;
        }
        const _bind$11 = self.input_sizes;
        if (i < 0 || i >= _bind$11.len) {
          $panic();
        }
        const _bind$12 = _M0FP37walkzzz4cann4core10check__acl(_M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi18aclrt__memcpy__h2d(api, _dev_ptr, _bind$11.buf[i], input, BigInt.asUintN(64, BigInt(input.length))));
        if (_bind$12.$tag === 1) {
          const _ok = _bind$12;
          _ok._0;
        } else {
          const _err$2 = _bind$12;
          _err = _err$2._0;
          break _L;
        }
        const _bind$13 = self.input_sizes;
        if (i < 0 || i >= _bind$13.len) {
          $panic();
        }
        const data_buffer = _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi25acl__create__data__buffer(api, _dev_ptr, _bind$13.buf[i]);
        _M0MPC15array5Array4pushGlE(data_buffers, data_buffer);
        const _bind$14 = _M0FP37walkzzz4cann4core10check__acl(_M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi28aclmdl__add__dataset__buffer(api, input_dataset, data_buffer));
        if (_bind$14.$tag === 1) {
          const _ok = _bind$14;
          _ok._0;
        } else {
          const _err$2 = _bind$14;
          _err = _err$2._0;
          break _L;
        }
        _tmp$2 = i + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    const output_dataset = _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi23aclmdl__create__dataset(api);
    _M0MPC15array5Array4pushGlE(datasets, output_dataset);
    const _bind$5 = self.output_sizes.len;
    let _tmp$3 = 0;
    while (true) {
      const i = _tmp$3;
      if (i < _bind$5) {
        const _bind$6 = self.output_sizes;
        if (i < 0 || i >= _bind$6.len) {
          $panic();
        }
        const _bind$7 = _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi13aclrt__malloc(api, _bind$6.buf[i], 0);
        const _malloc_status = _bind$7._0;
        const _dev_ptr = _bind$7._1;
        const _bind$8 = _M0FP37walkzzz4cann4core10check__acl(_malloc_status);
        if (_bind$8.$tag === 1) {
          const _ok = _bind$8;
          _ok._0;
        } else {
          const _err$2 = _bind$8;
          _err = _err$2._0;
          break _L;
        }
        _M0MPC15array5Array4pushGlE(dev_ptrs, _dev_ptr);
        const _bind$9 = self.output_sizes;
        if (i < 0 || i >= _bind$9.len) {
          $panic();
        }
        const data_buffer = _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi25acl__create__data__buffer(api, _dev_ptr, _bind$9.buf[i]);
        _M0MPC15array5Array4pushGlE(data_buffers, data_buffer);
        const _bind$10 = _M0FP37walkzzz4cann4core10check__acl(_M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi28aclmdl__add__dataset__buffer(api, output_dataset, data_buffer));
        if (_bind$10.$tag === 1) {
          const _ok = _bind$10;
          _ok._0;
        } else {
          const _err$2 = _bind$10;
          _err = _err$2._0;
          break _L;
        }
        _tmp$3 = i + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    const _bind$6 = _M0FP37walkzzz4cann4core10check__acl(_M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi15aclmdl__execute(api, self.model_id, input_dataset, output_dataset));
    if (_bind$6.$tag === 1) {
      const _ok = _bind$6;
      _ok._0;
    } else {
      const _err$2 = _bind$6;
      _err = _err$2._0;
      break _L;
    }
    const _bind$7 = _M0FP37walkzzz4cann4core10check__acl(_M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi26aclrt__synchronize__stream(api, cann.stream));
    if (_bind$7.$tag === 1) {
      const _ok = _bind$7;
      _ok._0;
    } else {
      const _err$2 = _bind$7;
      _err = _err$2._0;
      break _L;
    }
    const input_count = inputs.len;
    const _bind$8 = self.output_sizes.len;
    let _tmp$4 = 0;
    while (true) {
      const i = _tmp$4;
      if (i < _bind$8) {
        const _bind$9 = input_count + i | 0;
        if (_bind$9 < 0 || _bind$9 >= dev_ptrs.len) {
          $panic();
        }
        const _tmp$5 = dev_ptrs.buf[_bind$9];
        const _bind$10 = self.output_sizes;
        if (i < 0 || i >= _bind$10.len) {
          $panic();
        }
        const _bind$11 = _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi18aclrt__memcpy__d2h(api, _tmp$5, _bind$10.buf[i]);
        const _d2h_status = _bind$11._0;
        const _output = _bind$11._1;
        const _bind$12 = _M0FP37walkzzz4cann4core10check__acl(_d2h_status);
        if (_bind$12.$tag === 1) {
          const _ok = _bind$12;
          _ok._0;
        } else {
          const _err$2 = _bind$12;
          _err = _err$2._0;
          break _L;
        }
        _M0MPC15array5Array4pushGlE(outputs, _output);
        _tmp$4 = i + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    const _bind$9 = _M0FP37walkzzz4cann4core10check__acl(_M0MP37walkzzz4cann7runtime5Model18cleanup__executionGRP37walkzzz4cann4mock10MockAclApiE(api, datasets, data_buffers, dev_ptrs));
    if (_bind$9.$tag === 1) {
      const _ok = _bind$9;
      _ok._0;
    } else {
      const _err$2 = _bind$9;
      _err = _err$2._0;
      break _L;
    }
    return new _M0DTPC16result6ResultGRPB5ArrayGzERP37walkzzz4cann4core9CannErrorE2Ok(outputs);
  }
  _M0MP37walkzzz4cann7runtime5Model18cleanup__executionGRP37walkzzz4cann4mock10MockAclApiE(api, datasets, data_buffers, dev_ptrs);
  return new _M0DTPC16result6ResultGRPB5ArrayGzERP37walkzzz4cann4core9CannErrorE3Err(_err);
}
function _M0MP37walkzzz4cann7runtime4Cann4openGRP37walkzzz4cann4mock10MockAclApiE(api, device_id) {
  const _bind = _M0FP37walkzzz4cann4core10check__acl(_M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi9acl__init(api, ""));
  if (_bind.$tag === 1) {
    const _ok = _bind;
    _ok._0;
  } else {
    return _bind;
  }
  const set_status = _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi18aclrt__set__device(api, device_id);
  if (set_status !== 0) {
    _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi13acl__finalize(api);
    const _bind$2 = _M0FP37walkzzz4cann4core10check__acl(set_status);
    if (_bind$2.$tag === 1) {
      const _ok = _bind$2;
      _ok._0;
    } else {
      return _bind$2;
    }
  }
  const _bind$2 = _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi22aclrt__create__context(api, device_id);
  const _context_status = _bind$2._0;
  const _context = _bind$2._1;
  if (_context_status !== 0) {
    _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi20aclrt__reset__device(api, device_id);
    _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi13acl__finalize(api);
    const _bind$3 = _M0FP37walkzzz4cann4core10check__acl(_context_status);
    if (_bind$3.$tag === 1) {
      const _ok = _bind$3;
      _ok._0;
    } else {
      return _bind$3;
    }
  }
  const _bind$3 = _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi21aclrt__create__stream(api);
  const _stream_status = _bind$3._0;
  const _stream = _bind$3._1;
  if (_stream_status !== 0) {
    _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi23aclrt__destroy__context(api, _context);
    _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi20aclrt__reset__device(api, device_id);
    _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi13acl__finalize(api);
    const _bind$4 = _M0FP37walkzzz4cann4core10check__acl(_stream_status);
    if (_bind$4.$tag === 1) {
      const _ok = _bind$4;
      _ok._0;
    } else {
      return _bind$4;
    }
  }
  return new _M0DTPC16result6ResultGRP37walkzzz4cann7runtime4CannGRP37walkzzz4cann4mock10MockAclApiERP37walkzzz4cann4core9CannErrorE2Ok(new _M0TP37walkzzz4cann7runtime4CannGRP37walkzzz4cann4mock10MockAclApiE(api, device_id, _context, _stream, false));
}
function _M0MP37walkzzz4cann7runtime4Cann5closeGRP37walkzzz4cann4mock10MockAclApiE(self) {
  if (self.closed) {
    return new _M0DTPC16result6ResultGuRP37walkzzz4cann4core9CannErrorE2Ok(undefined);
  }
  self.closed = true;
  let first = 0;
  const stream_status = _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi22aclrt__destroy__stream(self.api, self.stream);
  if (stream_status !== 0) {
    first = stream_status;
  }
  const context_status = _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi23aclrt__destroy__context(self.api, self.context);
  if (context_status !== 0 && first === 0) {
    first = context_status;
  }
  const reset_status = _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi20aclrt__reset__device(self.api, self.device_id);
  if (reset_status !== 0 && first === 0) {
    first = reset_status;
  }
  const finalize_status = _M0IP37walkzzz4cann4mock10MockAclApiP37walkzzz4cann4core6AclApi13acl__finalize(self.api);
  if (finalize_status !== 0 && first === 0) {
    first = finalize_status;
  }
  return _M0FP37walkzzz4cann4core10check__acl(first);
}
function _M0FP37walkzzz4cann10playground13cann__version() {
  return _M0FP27walkzzz4cann7version;
}
function _M0FP37walkzzz4cann10playground14bytes__of__raw(raw) {
  if (raw.length !== 16) {
    return undefined;
  }
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < 16) {
      if ((i >>> 0 < raw.length ? raw.charCodeAt(i) : $oob()) > 255) {
        return undefined;
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _p = $makebytes(16, (0 >>> 0 < raw.length ? raw.charCodeAt(0) : $oob()) & 255);
  let _tmp$2 = 1;
  while (true) {
    const _p$2 = _tmp$2;
    if (_p$2 < 16) {
      if (_p$2 >>> 0 < _p.length) {
        _p[_p$2] = (_p$2 >>> 0 < raw.length ? raw.charCodeAt(_p$2) : $oob()) & 255;
      } else {
        $oob();
      }
      _tmp$2 = _p$2 + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return _p;
}
function _M0FP37walkzzz4cann10playground14raw__of__bytes(bytes) {
  const result = _M0MPB13StringBuilder21StringBuilder_2einner(8);
  const _bind = bytes.length;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const b = bytes[_];
      const _bind$2 = _M0MPC13int3Int8to__char(b);
      if (_bind$2 === -1) {
        _M0IPB13StringBuilderPB6Logger11write__char(result, 65533);
      } else {
        const _Some = _bind$2;
        const _c = _Some;
        _M0IPB13StringBuilderPB6Logger11write__char(result, _c);
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return result.val;
}
function _M0FP37walkzzz4cann10playground13run__identity(mock, raw) {
  const _bind = _M0FP37walkzzz4cann10playground14bytes__of__raw(raw);
  let input;
  if (_bind === undefined) {
    return "err:输入必须为 16 字节（Float32 × [1,4]）";
  } else {
    const _Some = _bind;
    input = _Some;
  }
  let _try_err;
  _L: {
    const _bind$2 = _M0MP37walkzzz4cann7runtime4Cann4openGRP37walkzzz4cann4mock10MockAclApiE(mock, 0);
    let cann;
    if (_bind$2.$tag === 1) {
      const _ok = _bind$2;
      cann = _ok._0;
    } else {
      const _err = _bind$2;
      _try_err = _err._0;
      break _L;
    }
    const _bind$3 = _M0MP37walkzzz4cann7runtime5Model4loadGRP37walkzzz4cann4mock10MockAclApiE(cann, "identity.om");
    let model;
    if (_bind$3.$tag === 1) {
      const _ok = _bind$3;
      model = _ok._0;
    } else {
      const _err = _bind$3;
      _try_err = _err._0;
      break _L;
    }
    const _bind$4 = _M0MP37walkzzz4cann7runtime5Model7executeGRP37walkzzz4cann4mock10MockAclApiE(model, cann, new _M0TPB5ArrayGzE([input], 1));
    let outputs;
    if (_bind$4.$tag === 1) {
      const _ok = _bind$4;
      outputs = _ok._0;
    } else {
      const _err = _bind$4;
      _try_err = _err._0;
      break _L;
    }
    const _bind$5 = _M0MP37walkzzz4cann7runtime5Model6unloadGRP37walkzzz4cann4mock10MockAclApiE(model);
    if (_bind$5.$tag === 1) {
      const _ok = _bind$5;
      _ok._0;
    } else {
      const _err = _bind$5;
      _try_err = _err._0;
      break _L;
    }
    const _bind$6 = _M0MP37walkzzz4cann7runtime4Cann5closeGRP37walkzzz4cann4mock10MockAclApiE(cann);
    if (_bind$6.$tag === 1) {
      const _ok = _bind$6;
      _ok._0;
    } else {
      const _err = _bind$6;
      _try_err = _err._0;
      break _L;
    }
    if (0 >= outputs.len) {
      $panic();
    }
    return `ok:${_M0FP37walkzzz4cann10playground14raw__of__bytes(outputs.buf[0])}`;
  }
  return `err:${_M0FP37walkzzz4cann4core15describe__error(_try_err)}`;
}
function _M0FP37walkzzz4cann10playground25cann__identity__inference(raw) {
  return _M0FP37walkzzz4cann10playground13run__identity(_M0MP37walkzzz4cann4mock10MockAclApi3new(), raw);
}
function _M0FP37walkzzz4cann10playground22cann__identity__inject(code, raw) {
  const mock = _M0MP37walkzzz4cann4mock10MockAclApi3new();
  mock.fail_next = code;
  return _M0FP37walkzzz4cann10playground13run__identity(mock, raw);
}
function _M0FP37walkzzz4cann10playground21cann__describe__error(code) {
  return _M0FP37walkzzz4cann4core20describe__acl__error(code);
}
function _M0FP37walkzzz4cann10playground11dtype__name(dtype) {
  switch (dtype) {
    case 0: {
      return "float";
    }
    case 1: {
      return "float16";
    }
    case 2: {
      return "bfloat16";
    }
    case 3: {
      return "double";
    }
    case 4: {
      return "int8";
    }
    case 5: {
      return "int16";
    }
    case 6: {
      return "int32";
    }
    case 7: {
      return "int64";
    }
    case 8: {
      return "uint8";
    }
    case 9: {
      return "uint16";
    }
    case 10: {
      return "uint32";
    }
    case 11: {
      return "uint64";
    }
    default: {
      return "bool";
    }
  }
}
function _M0FP37walkzzz4cann10playground18cann__dtype__table() {
  let dtypes_buf = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  let dtypes_len = 13;
  const lines = new _M0TPB5ArrayGsE([], 0);
  const _bind = dtypes_len;
  const _bind$2 = dtypes_buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const dtype = _bind$2[_];
      _M0MPC15array5Array4pushGlE(lines, `${_M0FP37walkzzz4cann10playground11dtype__name(dtype)}|${_M0MPC13int3Int18to__string_2einner(_M0MP37walkzzz4cann4core5DType7to__acl(dtype), 10)}|${_M0MPC13int3Int18to__string_2einner(_M0MP37walkzzz4cann4core5DType13element__size(dtype), 10)}`);
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return _M0MPC15array5Array4joinGsE(lines, _M0FP37walkzzz4cann10playground18cann__dtype__tableN6recordS1452);
}
export { _M0FP37walkzzz4cann10playground13cann__version as cann_version, _M0FP37walkzzz4cann10playground25cann__identity__inference as cann_identity_inference, _M0FP37walkzzz4cann10playground22cann__identity__inject as cann_identity_inject, _M0FP37walkzzz4cann10playground21cann__describe__error as cann_describe_error, _M0FP37walkzzz4cann10playground18cann__dtype__table as cann_dtype_table }
