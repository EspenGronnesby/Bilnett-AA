//region block: polyfills
if (typeof Math.imul === 'undefined') {
  Math.imul = function imul(a, b) {
    return (a & 4.29490176E9) * (b & 65535) + (a & 65535) * (b | 0) | 0;
  };
}
if (typeof ArrayBuffer.isView === 'undefined') {
  ArrayBuffer.isView = function (a) {
    return a != null && a.__proto__ != null && a.__proto__.__proto__ === Int8Array.prototype.__proto__;
  };
}
if (typeof Array.prototype.fill === 'undefined') {
  // Polyfill from https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/fill#Polyfill
  Object.defineProperty(Array.prototype, 'fill', {value: function (value) {
    // Steps 1-2.
    if (this == null) {
      throw new TypeError('this is null or not defined');
    }
    var O = Object(this); // Steps 3-5.
    var len = O.length >>> 0; // Steps 6-7.
    var start = arguments[1];
    var relativeStart = start >> 0; // Step 8.
    var k = relativeStart < 0 ? Math.max(len + relativeStart, 0) : Math.min(relativeStart, len); // Steps 9-10.
    var end = arguments[2];
    var relativeEnd = end === undefined ? len : end >> 0; // Step 11.
    var finalValue = relativeEnd < 0 ? Math.max(len + relativeEnd, 0) : Math.min(relativeEnd, len); // Step 12.
    while (k < finalValue) {
      O[k] = value;
      k++;
    }
    ; // Step 13.
    return O;
  }});
}
[Int8Array, Int16Array, Uint16Array, Int32Array, Float32Array, Float64Array].forEach(function (TypedArray) {
  if (typeof TypedArray.prototype.fill === 'undefined') {
    Object.defineProperty(TypedArray.prototype, 'fill', {value: Array.prototype.fill});
  }
});
[Int8Array, Int16Array, Uint16Array, Int32Array, Float32Array, Float64Array].forEach(function (TypedArray) {
  if (typeof TypedArray.prototype.sort === 'undefined') {
    Object.defineProperty(TypedArray.prototype, 'sort', {value: function (compareFunction) {
      compareFunction = compareFunction || function (a, b) {
        if (a < b)
          return -1;
        if (a > b)
          return 1;
        if (a === b) {
          if (a !== 0)
            return 0;
          var ia = 1 / a;
          return ia === 1 / b ? 0 : ia < 0 ? -1 : 1;
        }
        return a !== a ? b !== b ? 0 : 1 : -1;
      };
      return Array.prototype.sort.call(this, compareFunction || totalOrderComparator);
    }});
  }
});
if (typeof Math.clz32 === 'undefined') {
  Math.clz32 = function (log, LN2) {
    return function (x) {
      var asUint = x >>> 0;
      if (asUint === 0) {
        return 32;
      }
      return 31 - (log(asUint) / LN2 | 0) | 0; // the "| 0" acts like math.floor
    };
  }(Math.log, Math.LN2);
}
if (typeof Math.hypot === 'undefined') {
  Math.hypot = function () {
    var y = 0;
    var length = arguments.length;
    for (var i = 0; i < length; i++) {
      if (arguments[i] === Infinity || arguments[i] === -Infinity) {
        return Infinity;
      }
      y += arguments[i] * arguments[i];
    }
    return Math.sqrt(y);
  };
}
if (typeof Math.log10 === 'undefined') {
  Math.log10 = function (x) {
    return Math.log(x) * Math.LOG10E;
  };
}
if (typeof Math.tanh === 'undefined') {
  var epsilon = 2.220446049250313E-16;
  var taylor_2_bound = Math.sqrt(epsilon);
  var taylor_n_bound = Math.sqrt(taylor_2_bound);
  Math.tanh = function (x) {
    if (Math.abs(x) < taylor_n_bound) {
      var result = x;
      if (Math.abs(x) > taylor_2_bound) {
        result -= x * x * x / 3;
      }
      return result;
    } else {
      var a = Math.exp(+x), b = Math.exp(-x);
      return a === Infinity ? 1 : b === Infinity ? -1 : (a - b) / (a + b);
    }
  };
}
if (typeof String.prototype.endsWith === 'undefined') {
  Object.defineProperty(String.prototype, 'endsWith', {value: function (searchString, position) {
    var subjectString = this.toString();
    if (position === undefined || position > subjectString.length) {
      position = subjectString.length;
    }
    position -= searchString.length;
    var lastIndex = subjectString.indexOf(searchString, position);
    return lastIndex !== -1 && lastIndex === position;
  }});
}
//endregion
//region block: imports
var imul_0 = Math.imul;
var isView = ArrayBuffer.isView;
var clz32 = Math.clz32;
var hypot = Math.hypot;
var log10 = Math.log10;
var tanh = Math.tanh;
//endregion
//region block: pre-declaration
initMetadataForInterface(CharSequence, 'CharSequence');
initMetadataForInterface(Comparable, 'Comparable');
initMetadataForClass(Number_0, 'Number');
initMetadataForClass(asSequence$$inlined$Sequence$1);
initMetadataForClass(asIterable$$inlined$Iterable$1);
initMetadataForClass(Char, 'Char', VOID, VOID, [Comparable]);
initMetadataForInterface(Collection, 'Collection');
initMetadataForInterface(KtSet, 'Set', VOID, VOID, [Collection]);
initMetadataForInterface(KtList, 'List', VOID, VOID, [Collection]);
initMetadataForInterface(Entry, 'Entry');
initMetadataForInterface(KtMap, 'Map');
initMetadataForCompanion(Companion);
initMetadataForClass(Enum, 'Enum', VOID, VOID, [Comparable]);
initMetadataForCompanion(Companion_0);
initMetadataForClass(Long, 'Long', VOID, Number_0, [Comparable]);
initMetadataForInterface(FunctionAdapter, 'FunctionAdapter');
initMetadataForObject(Digit, 'Digit');
initMetadataForInterface(Comparator, 'Comparator');
initMetadataForObject(Unit, 'Unit');
initMetadataForClass(AbstractCollection, 'AbstractCollection', VOID, VOID, [Collection]);
initMetadataForClass(AbstractMutableCollection, 'AbstractMutableCollection', VOID, AbstractCollection, [Collection]);
initMetadataForClass(IteratorImpl, 'IteratorImpl');
initMetadataForClass(ListIteratorImpl, 'ListIteratorImpl', VOID, IteratorImpl);
initMetadataForClass(AbstractMutableList, 'AbstractMutableList', VOID, AbstractMutableCollection, [KtList, Collection]);
initMetadataForInterface(RandomAccess, 'RandomAccess');
initMetadataForClass(SubList, 'SubList', VOID, AbstractMutableList, [RandomAccess]);
initMetadataForClass(AbstractMap, 'AbstractMap', VOID, VOID, [KtMap]);
initMetadataForClass(AbstractMutableMap, 'AbstractMutableMap', VOID, AbstractMap, [KtMap]);
initMetadataForClass(AbstractMutableSet, 'AbstractMutableSet', VOID, AbstractMutableCollection, [KtSet, Collection]);
initMetadataForCompanion(Companion_1);
initMetadataForClass(ArrayList, 'ArrayList', ArrayList_init_$Create$, AbstractMutableList, [KtList, Collection, RandomAccess]);
initMetadataForClass(HashMap, 'HashMap', HashMap_init_$Create$, AbstractMutableMap, [KtMap]);
initMetadataForClass(HashMapEntrySetBase, 'HashMapEntrySetBase', VOID, AbstractMutableSet, [KtSet, Collection]);
initMetadataForClass(HashMapEntrySet, 'HashMapEntrySet', VOID, HashMapEntrySetBase);
initMetadataForClass(HashSet, 'HashSet', HashSet_init_$Create$, AbstractMutableSet, [KtSet, Collection]);
initMetadataForCompanion(Companion_2);
initMetadataForClass(Itr, 'Itr');
initMetadataForClass(KeysItr, 'KeysItr', VOID, Itr);
initMetadataForClass(EntriesItr, 'EntriesItr', VOID, Itr);
initMetadataForClass(EntryRef, 'EntryRef', VOID, VOID, [Entry]);
function containsAllEntries(m) {
  var tmp$ret$0;
  $l$block_0: {
    // Inline function 'kotlin.collections.all' call
    var tmp;
    if (isInterface(m, Collection)) {
      tmp = m.o();
    } else {
      tmp = false;
    }
    if (tmp) {
      tmp$ret$0 = true;
      break $l$block_0;
    }
    var _iterator__ex2g4s = m.j();
    while (_iterator__ex2g4s.k()) {
      var element = _iterator__ex2g4s.l();
      // Inline function 'kotlin.js.unsafeCast' call
      // Inline function 'kotlin.js.asDynamic' call
      var entry = element;
      var tmp_0;
      if (!(entry == null) ? isInterface(entry, Entry) : false) {
        tmp_0 = this.c5(entry);
      } else {
        tmp_0 = false;
      }
      if (!tmp_0) {
        tmp$ret$0 = false;
        break $l$block_0;
      }
    }
    tmp$ret$0 = true;
  }
  return tmp$ret$0;
}
initMetadataForInterface(InternalMap, 'InternalMap');
initMetadataForClass(InternalHashMap, 'InternalHashMap', InternalHashMap_init_$Create$, VOID, [InternalMap]);
initMetadataForClass(LinkedHashSet, 'LinkedHashSet', LinkedHashSet_init_$Create$, HashSet, [KtSet, Collection]);
initMetadataForClass(Exception, 'Exception', Exception_init_$Create$, Error);
initMetadataForClass(RuntimeException, 'RuntimeException', RuntimeException_init_$Create$, Exception);
initMetadataForClass(UnsupportedOperationException, 'UnsupportedOperationException', UnsupportedOperationException_init_$Create$, RuntimeException);
initMetadataForClass(IllegalArgumentException, 'IllegalArgumentException', IllegalArgumentException_init_$Create$, RuntimeException);
initMetadataForClass(NoSuchElementException, 'NoSuchElementException', NoSuchElementException_init_$Create$, RuntimeException);
initMetadataForClass(IndexOutOfBoundsException, 'IndexOutOfBoundsException', IndexOutOfBoundsException_init_$Create$, RuntimeException);
initMetadataForClass(IllegalStateException, 'IllegalStateException', IllegalStateException_init_$Create$, RuntimeException);
initMetadataForClass(ConcurrentModificationException, 'ConcurrentModificationException', ConcurrentModificationException_init_$Create$, RuntimeException);
initMetadataForClass(ArithmeticException, 'ArithmeticException', ArithmeticException_init_$Create$, RuntimeException);
initMetadataForClass(NumberFormatException, 'NumberFormatException', NumberFormatException_init_$Create$, IllegalArgumentException);
initMetadataForClass(NoWhenBranchMatchedException, 'NoWhenBranchMatchedException', NoWhenBranchMatchedException_init_$Create$, RuntimeException);
initMetadataForClass(NullPointerException, 'NullPointerException', NullPointerException_init_$Create$, RuntimeException);
initMetadataForClass(ClassCastException, 'ClassCastException', ClassCastException_init_$Create$, RuntimeException);
initMetadataForClass(KClassImpl, 'KClassImpl');
initMetadataForClass(PrimitiveKClassImpl, 'PrimitiveKClassImpl', VOID, KClassImpl);
initMetadataForObject(NothingKClassImpl, 'NothingKClassImpl', VOID, KClassImpl);
initMetadataForClass(StringBuilder, 'StringBuilder', StringBuilder_init_$Create$_0, VOID, [CharSequence]);
initMetadataForCompanion(Companion_3);
initMetadataForClass(Regex, 'Regex');
initMetadataForClass(RegexOption, 'RegexOption', VOID, Enum);
initMetadataForClass(MatchGroup, 'MatchGroup');
initMetadataForInterface(MatchNamedGroupCollection, 'MatchNamedGroupCollection', VOID, VOID, [Collection]);
initMetadataForClass(findNext$1$groups$1, VOID, VOID, AbstractCollection, [MatchNamedGroupCollection]);
initMetadataForClass(AbstractList, 'AbstractList', VOID, AbstractCollection, [KtList]);
initMetadataForClass(findNext$1$groupValues$1, VOID, VOID, AbstractList);
initMetadataForClass(findNext$1);
initMetadataForClass(sam$kotlin_Comparator$0, 'sam$kotlin_Comparator$0', VOID, VOID, [Comparator, FunctionAdapter]);
initMetadataForClass(IteratorImpl_0, 'IteratorImpl');
initMetadataForClass(ListIteratorImpl_0, 'ListIteratorImpl', VOID, IteratorImpl_0);
initMetadataForCompanion(Companion_4);
initMetadataForCompanion(Companion_5);
initMetadataForCompanion(Companion_6);
initMetadataForObject(EmptyList, 'EmptyList', VOID, VOID, [KtList, RandomAccess]);
initMetadataForObject(EmptyIterator, 'EmptyIterator');
initMetadataForClass(IntIterator, 'IntIterator');
initMetadataForClass(TransformingSequence$iterator$1);
initMetadataForClass(TransformingSequence, 'TransformingSequence');
initMetadataForObject(EmptySet, 'EmptySet', VOID, VOID, [KtSet]);
initMetadataForObject(NaturalOrderComparator, 'NaturalOrderComparator', VOID, VOID, [Comparator]);
initMetadataForClass(EnumEntriesList, 'EnumEntriesList', VOID, AbstractList, [KtList, RandomAccess]);
initMetadataForClass(Random, 'Random');
initMetadataForObject(Default, 'Default', VOID, Random);
initMetadataForCompanion(Companion_7);
initMetadataForClass(XorWowRandom, 'XorWowRandom', VOID, Random);
initMetadataForCompanion(Companion_8);
initMetadataForClass(IntProgression, 'IntProgression');
function contains(value) {
  return compareTo(value, this.g6()) >= 0 && compareTo(value, this.l8()) < 0;
}
initMetadataForInterface(OpenEndRange, 'OpenEndRange');
initMetadataForClass(IntRange, 'IntRange', VOID, IntProgression, [OpenEndRange]);
initMetadataForClass(IntProgressionIterator, 'IntProgressionIterator', VOID, IntIterator);
initMetadataForCompanion(Companion_9);
initMetadataForClass(OpenEndFloatRange, 'OpenEndFloatRange', VOID, VOID, [OpenEndRange]);
initMetadataForClass(DelimitedRangesSequence$iterator$1);
initMetadataForClass(DelimitedRangesSequence, 'DelimitedRangesSequence');
initMetadataForClass(Pair, 'Pair');
initMetadataForObject(BuildUpModel, 'BuildUpModel');
initMetadataForClass(Phase, 'Phase', VOID, Enum);
initMetadataForCompanion(Companion_10);
initMetadataForClass(DancerDirector, 'DancerDirector', DancerDirector);
initMetadataForClass(DisplaySpectrum, 'DisplaySpectrum', DisplaySpectrum);
initMetadataForClass(BeatClock, 'BeatClock', BeatClock);
initMetadataForClass(FlashBudget, 'FlashBudget', FlashBudget);
initMetadataForClass(Genre, 'Genre', VOID, Enum);
initMetadataForClass(PartyProfile, 'PartyProfile');
initMetadataForClass(GenreDetector, 'GenreDetector', GenreDetector);
initMetadataForClass(SongPart, 'SongPart', VOID, Enum);
initMetadataForClass(DropKind, 'DropKind', VOID, Enum);
initMetadataForClass(StructureHud, 'StructureHud', StructureHud);
initMetadataForObject(PartyTuning, 'PartyTuning');
initMetadataForClass(HardstyleStructure, 'HardstyleStructure', HardstyleStructure);
initMetadataForClass(HardSub, 'HardSub', VOID, Enum);
initMetadataForClass(HardSubDetector, 'HardSubDetector', HardSubDetector);
initMetadataForClass(HardstyleFrame, 'HardstyleFrame', HardstyleFrame);
initMetadataForClass(HardstyleAudio, 'HardstyleAudio', HardstyleAudio);
initMetadataForClass(BeatTracker, 'BeatTracker', BeatTracker);
initMetadataForClass(HardstyleSpectrum, 'HardstyleSpectrum', HardstyleSpectrum);
initMetadataForClass(KokoHakken, 'KokoHakken', KokoHakken);
initMetadataForClass(KokoInput, 'KokoInput');
initMetadataForClass(Act, 'Act', VOID, Enum);
initMetadataForCompanion(Companion_11);
initMetadataForClass(KokoShow, 'KokoShow', KokoShow);
initMetadataForClass(OrbBandSpec, 'OrbBandSpec');
initMetadataForClass(OrbLayerSpec, 'OrbLayerSpec');
initMetadataForClass(OrbSource, 'OrbSource', VOID, Enum);
initMetadataForClass(OrbGeometry, 'OrbGeometry', OrbGeometry);
initMetadataForCompanion(Companion_12);
initMetadataForClass(PartyFx, 'PartyFx', VOID, Enum);
initMetadataForClass(PartySettings, 'PartySettings', PartySettings);
initMetadataForClass(PcmFft, 'PcmFft');
initMetadataForObject(RaveLog, 'RaveLog');
initMetadataForObject(SongKey, 'SongKey');
initMetadataForClass(SongListener, 'SongListener', SongListener);
initMetadataForClass(MapSource, 'MapSource', VOID, Enum);
initMetadataForClass(MapPart, 'MapPart');
initMetadataForClass(SongAhead, 'SongAhead');
initMetadataForCompanion(Companion_13);
initMetadataForClass(sam$kotlin_Comparator$0_0, 'sam$kotlin_Comparator$0', VOID, VOID, [Comparator, FunctionAdapter]);
initMetadataForClass(SongMap, 'SongMap');
initMetadataForCompanion(Companion_14);
initMetadataForClass(SongMapFollower, 'SongMapFollower', SongMapFollower);
initMetadataForClass(MapSlot, 'MapSlot');
initMetadataForCompanion(Companion_15);
initMetadataForClass(sam$kotlin_Comparator$0_1, 'sam$kotlin_Comparator$0', VOID, VOID, [Comparator, FunctionAdapter]);
initMetadataForClass(SongMapRecorder, 'SongMapRecorder', SongMapRecorder);
initMetadataForClass(sam$kotlin_Comparator$0_2, 'sam$kotlin_Comparator$0', VOID, VOID, [Comparator, FunctionAdapter]);
initMetadataForObject(SongMapper, 'SongMapper');
initMetadataForClass(VocalStartAligner, 'VocalStartAligner', VocalStartAligner);
initMetadataForClass(GenreLook, 'GenreLook', GenreLook);
initMetadataForObject(GenreRules, 'GenreRules');
initMetadataForClass(WebPartyEngine, 'WebPartyEngine', WebPartyEngine);
initMetadataForClass(WebVocalStartAligner, 'WebVocalStartAligner', WebVocalStartAligner);
//endregion
function CharSequence() {
}
function Comparable() {
}
function Number_0() {
}
function indexOf(_this__u8e3s4, element) {
  if (element == null) {
    var inductionVariable = 0;
    var last = _this__u8e3s4.length - 1 | 0;
    if (inductionVariable <= last)
      do {
        var index = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        if (_this__u8e3s4[index] == null) {
          return index;
        }
      }
       while (inductionVariable <= last);
  } else {
    var inductionVariable_0 = 0;
    var last_0 = _this__u8e3s4.length - 1 | 0;
    if (inductionVariable_0 <= last_0)
      do {
        var index_0 = inductionVariable_0;
        inductionVariable_0 = inductionVariable_0 + 1 | 0;
        if (equals(element, _this__u8e3s4[index_0])) {
          return index_0;
        }
      }
       while (inductionVariable_0 <= last_0);
  }
  return -1;
}
function get_lastIndex(_this__u8e3s4) {
  return _this__u8e3s4.length - 1 | 0;
}
function get_indices(_this__u8e3s4) {
  return new IntRange(0, get_lastIndex_0(_this__u8e3s4));
}
function get_indices_0(_this__u8e3s4) {
  return new IntRange(0, get_lastIndex_1(_this__u8e3s4));
}
function get_lastIndex_0(_this__u8e3s4) {
  return _this__u8e3s4.length - 1 | 0;
}
function get_lastIndex_1(_this__u8e3s4) {
  return _this__u8e3s4.length - 1 | 0;
}
function joinToString(_this__u8e3s4, separator, prefix, postfix, limit, truncated, transform) {
  separator = separator === VOID ? ', ' : separator;
  prefix = prefix === VOID ? '' : prefix;
  postfix = postfix === VOID ? '' : postfix;
  limit = limit === VOID ? -1 : limit;
  truncated = truncated === VOID ? '...' : truncated;
  transform = transform === VOID ? null : transform;
  return joinTo(_this__u8e3s4, StringBuilder_init_$Create$_0(), separator, prefix, postfix, limit, truncated, transform).toString();
}
function joinTo(_this__u8e3s4, buffer, separator, prefix, postfix, limit, truncated, transform) {
  separator = separator === VOID ? ', ' : separator;
  prefix = prefix === VOID ? '' : prefix;
  postfix = postfix === VOID ? '' : postfix;
  limit = limit === VOID ? -1 : limit;
  truncated = truncated === VOID ? '...' : truncated;
  transform = transform === VOID ? null : transform;
  buffer.e(prefix);
  var count = 0;
  var inductionVariable = 0;
  var last = _this__u8e3s4.length;
  $l$loop: while (inductionVariable < last) {
    var element = _this__u8e3s4[inductionVariable];
    inductionVariable = inductionVariable + 1 | 0;
    count = count + 1 | 0;
    if (count > 1) {
      buffer.e(separator);
    }
    if (limit < 0 || count <= limit) {
      appendElement(buffer, element, transform);
    } else
      break $l$loop;
  }
  if (limit >= 0 && count > limit) {
    buffer.e(truncated);
  }
  buffer.e(postfix);
  return buffer;
}
function sum(_this__u8e3s4) {
  var sum = 0.0;
  var inductionVariable = 0;
  var last = _this__u8e3s4.length;
  while (inductionVariable < last) {
    var element = _this__u8e3s4[inductionVariable];
    inductionVariable = inductionVariable + 1 | 0;
    sum = sum + element;
  }
  return sum;
}
function sorted(_this__u8e3s4) {
  // Inline function 'kotlin.apply' call
  var this_0 = toTypedArray(_this__u8e3s4);
  sort_0(this_0);
  return asList(this_0);
}
function maxOrNull(_this__u8e3s4) {
  // Inline function 'kotlin.collections.isEmpty' call
  if (_this__u8e3s4.length === 0)
    return null;
  var max = _this__u8e3s4[0];
  var inductionVariable = 1;
  var last = get_lastIndex_2(_this__u8e3s4);
  if (inductionVariable <= last)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var e = _this__u8e3s4[i];
      // Inline function 'kotlin.comparisons.maxOf' call
      var a = max;
      max = Math.max(a, e);
    }
     while (!(i === last));
  return max;
}
function get_lastIndex_2(_this__u8e3s4) {
  return _this__u8e3s4.length - 1 | 0;
}
function toList(_this__u8e3s4) {
  switch (_this__u8e3s4.length) {
    case 0:
      return emptyList();
    case 1:
      return listOf(_this__u8e3s4[0]);
    default:
      return toMutableList(_this__u8e3s4);
  }
}
function average(_this__u8e3s4) {
  var sum = 0.0;
  var count = 0;
  var inductionVariable = 0;
  var last = _this__u8e3s4.length;
  while (inductionVariable < last) {
    var element = _this__u8e3s4[inductionVariable];
    inductionVariable = inductionVariable + 1 | 0;
    sum = sum + element;
    count = count + 1 | 0;
  }
  return count === 0 ? NaN : sum / count;
}
function getOrNull(_this__u8e3s4, index) {
  return (0 <= index ? index <= (_this__u8e3s4.length - 1 | 0) : false) ? _this__u8e3s4[index] : null;
}
function get_indices_1(_this__u8e3s4) {
  return new IntRange(0, get_lastIndex_3(_this__u8e3s4));
}
function toList_0(_this__u8e3s4) {
  var tmp;
  switch (_this__u8e3s4.length) {
    case 0:
      tmp = emptyList();
      break;
    case 1:
      tmp = listOf(_this__u8e3s4[0]);
      break;
    default:
      // Inline function 'kotlin.collections.copyOf' call

      // Inline function 'kotlin.collections.copyOf' call

      // Inline function 'kotlin.js.asDynamic' call

      var tmp$ret$0 = _this__u8e3s4.slice();
      tmp = asList(tmp$ret$0);
      break;
  }
  return tmp;
}
function toMutableList(_this__u8e3s4) {
  var list = ArrayList_init_$Create$_0(_this__u8e3s4.length);
  var inductionVariable = 0;
  var last = _this__u8e3s4.length;
  while (inductionVariable < last) {
    var item = _this__u8e3s4[inductionVariable];
    inductionVariable = inductionVariable + 1 | 0;
    list.i(item);
  }
  return list;
}
function get_lastIndex_3(_this__u8e3s4) {
  return _this__u8e3s4.length - 1 | 0;
}
function toSet(_this__u8e3s4) {
  switch (_this__u8e3s4.length) {
    case 0:
      return emptySet();
    case 1:
      return setOf(_this__u8e3s4[0]);
    default:
      return toCollection(_this__u8e3s4, LinkedHashSet_init_$Create$_1(mapCapacity(_this__u8e3s4.length)));
  }
}
function single(_this__u8e3s4) {
  var tmp;
  switch (_this__u8e3s4.length) {
    case 0:
      throw NoSuchElementException_init_$Create$_0('Array is empty.');
    case 1:
      tmp = _this__u8e3s4[0];
      break;
    default:
      throw IllegalArgumentException_init_$Create$_0('Array has more than one element.');
  }
  return tmp;
}
function toCollection(_this__u8e3s4, destination) {
  var inductionVariable = 0;
  var last = _this__u8e3s4.length;
  while (inductionVariable < last) {
    var item = _this__u8e3s4[inductionVariable];
    inductionVariable = inductionVariable + 1 | 0;
    destination.i(item);
  }
  return destination;
}
function joinToString_0(_this__u8e3s4, separator, prefix, postfix, limit, truncated, transform) {
  separator = separator === VOID ? ', ' : separator;
  prefix = prefix === VOID ? '' : prefix;
  postfix = postfix === VOID ? '' : postfix;
  limit = limit === VOID ? -1 : limit;
  truncated = truncated === VOID ? '...' : truncated;
  transform = transform === VOID ? null : transform;
  return joinTo_0(_this__u8e3s4, StringBuilder_init_$Create$_0(), separator, prefix, postfix, limit, truncated, transform).toString();
}
function joinTo_0(_this__u8e3s4, buffer, separator, prefix, postfix, limit, truncated, transform) {
  separator = separator === VOID ? ', ' : separator;
  prefix = prefix === VOID ? '' : prefix;
  postfix = postfix === VOID ? '' : postfix;
  limit = limit === VOID ? -1 : limit;
  truncated = truncated === VOID ? '...' : truncated;
  transform = transform === VOID ? null : transform;
  buffer.e(prefix);
  var count = 0;
  var _iterator__ex2g4s = _this__u8e3s4.j();
  $l$loop: while (_iterator__ex2g4s.k()) {
    var element = _iterator__ex2g4s.l();
    count = count + 1 | 0;
    if (count > 1) {
      buffer.e(separator);
    }
    if (limit < 0 || count <= limit) {
      appendElement(buffer, element, transform);
    } else
      break $l$loop;
  }
  if (limit >= 0 && count > limit) {
    buffer.e(truncated);
  }
  buffer.e(postfix);
  return buffer;
}
function sorted_0(_this__u8e3s4) {
  if (isInterface(_this__u8e3s4, Collection)) {
    if (_this__u8e3s4.m() <= 1)
      return toList_1(_this__u8e3s4);
    // Inline function 'kotlin.collections.toTypedArray' call
    var tmp = copyToArray(_this__u8e3s4);
    // Inline function 'kotlin.apply' call
    var this_0 = isArray(tmp) ? tmp : THROW_CCE();
    sort_0(this_0);
    return asList(this_0);
  }
  // Inline function 'kotlin.apply' call
  var this_1 = toMutableList_0(_this__u8e3s4);
  sort_1(this_1);
  return this_1;
}
function firstOrNull(_this__u8e3s4) {
  return _this__u8e3s4.o() ? null : _this__u8e3s4.n(0);
}
function contains_0(_this__u8e3s4, element) {
  if (isInterface(_this__u8e3s4, Collection))
    return _this__u8e3s4.p(element);
  return indexOf_0(_this__u8e3s4, element) >= 0;
}
function sum_0(_this__u8e3s4) {
  var sum = 0;
  var _iterator__ex2g4s = _this__u8e3s4.j();
  while (_iterator__ex2g4s.k()) {
    var element = _iterator__ex2g4s.l();
    sum = sum + element | 0;
  }
  return sum;
}
function takeLast(_this__u8e3s4, n) {
  // Inline function 'kotlin.require' call
  if (!(n >= 0)) {
    var message = 'Requested element count ' + n + ' is less than zero.';
    throw IllegalArgumentException_init_$Create$_0(toString_1(message));
  }
  if (n === 0)
    return emptyList();
  var size = _this__u8e3s4.m();
  if (n >= size)
    return toList_1(_this__u8e3s4);
  if (n === 1)
    return listOf(last(_this__u8e3s4));
  var list = ArrayList_init_$Create$_0(n);
  if (isInterface(_this__u8e3s4, RandomAccess)) {
    var inductionVariable = size - n | 0;
    if (inductionVariable < size)
      do {
        var index = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        list.i(_this__u8e3s4.n(index));
      }
       while (inductionVariable < size);
  } else {
    // Inline function 'kotlin.collections.iterator' call
    var _iterator__ex2g4s = _this__u8e3s4.q(size - n | 0);
    while (_iterator__ex2g4s.k()) {
      var item = _iterator__ex2g4s.l();
      list.i(item);
    }
  }
  return list;
}
function getOrNull_0(_this__u8e3s4, index) {
  return (0 <= index ? index < _this__u8e3s4.m() : false) ? _this__u8e3s4.n(index) : null;
}
function drop(_this__u8e3s4, n) {
  // Inline function 'kotlin.require' call
  if (!(n >= 0)) {
    var message = 'Requested element count ' + n + ' is less than zero.';
    throw IllegalArgumentException_init_$Create$_0(toString_1(message));
  }
  if (n === 0)
    return toList_1(_this__u8e3s4);
  var list;
  if (isInterface(_this__u8e3s4, Collection)) {
    var resultSize = _this__u8e3s4.m() - n | 0;
    if (resultSize <= 0)
      return emptyList();
    if (resultSize === 1)
      return listOf(last_0(_this__u8e3s4));
    list = ArrayList_init_$Create$_0(resultSize);
    if (isInterface(_this__u8e3s4, KtList)) {
      if (isInterface(_this__u8e3s4, RandomAccess)) {
        var inductionVariable = n;
        var last = _this__u8e3s4.m();
        if (inductionVariable < last)
          do {
            var index = inductionVariable;
            inductionVariable = inductionVariable + 1 | 0;
            list.i(_this__u8e3s4.n(index));
          }
           while (inductionVariable < last);
      } else {
        // Inline function 'kotlin.collections.iterator' call
        var _iterator__ex2g4s = _this__u8e3s4.q(n);
        while (_iterator__ex2g4s.k()) {
          var item = _iterator__ex2g4s.l();
          list.i(item);
        }
      }
      return list;
    }
  } else {
    list = ArrayList_init_$Create$();
  }
  var count = 0;
  var _iterator__ex2g4s_0 = _this__u8e3s4.j();
  while (_iterator__ex2g4s_0.k()) {
    var item_0 = _iterator__ex2g4s_0.l();
    if (count >= n)
      list.i(item_0);
    else {
      count = count + 1 | 0;
    }
  }
  return optimizeReadOnlyList(list);
}
function lastOrNull(_this__u8e3s4) {
  return _this__u8e3s4.o() ? null : _this__u8e3s4.n(_this__u8e3s4.m() - 1 | 0);
}
function first(_this__u8e3s4) {
  if (_this__u8e3s4.o())
    throw NoSuchElementException_init_$Create$_0('List is empty.');
  return _this__u8e3s4.n(0);
}
function last(_this__u8e3s4) {
  if (_this__u8e3s4.o())
    throw NoSuchElementException_init_$Create$_0('List is empty.');
  return _this__u8e3s4.n(get_lastIndex_4(_this__u8e3s4));
}
function zipWithNext(_this__u8e3s4) {
  var tmp$ret$0;
  $l$block: {
    // Inline function 'kotlin.collections.zipWithNext' call
    var iterator = _this__u8e3s4.j();
    if (!iterator.k()) {
      tmp$ret$0 = emptyList();
      break $l$block;
    }
    // Inline function 'kotlin.collections.mutableListOf' call
    var result = ArrayList_init_$Create$();
    var current = iterator.l();
    while (iterator.k()) {
      var next = iterator.l();
      var a = current;
      var tmp$ret$2 = to(a, next);
      result.i(tmp$ret$2);
      current = next;
    }
    tmp$ret$0 = result;
  }
  return tmp$ret$0;
}
function distinct(_this__u8e3s4) {
  return toList_1(toMutableSet(_this__u8e3s4));
}
function plus(_this__u8e3s4, elements) {
  if (isInterface(elements, Collection)) {
    var result = ArrayList_init_$Create$_0(_this__u8e3s4.m() + elements.m() | 0);
    result.r(_this__u8e3s4);
    result.r(elements);
    return result;
  } else {
    var result_0 = ArrayList_init_$Create$_1(_this__u8e3s4);
    addAll(result_0, elements);
    return result_0;
  }
}
function toSet_0(_this__u8e3s4) {
  if (isInterface(_this__u8e3s4, Collection)) {
    var tmp;
    switch (_this__u8e3s4.m()) {
      case 0:
        tmp = emptySet();
        break;
      case 1:
        var tmp_0;
        if (isInterface(_this__u8e3s4, KtList)) {
          tmp_0 = _this__u8e3s4.n(0);
        } else {
          tmp_0 = _this__u8e3s4.j().l();
        }

        tmp = setOf(tmp_0);
        break;
      default:
        tmp = toCollection_0(_this__u8e3s4, LinkedHashSet_init_$Create$_1(mapCapacity(_this__u8e3s4.m())));
        break;
    }
    return tmp;
  }
  return optimizeReadOnlySet(toCollection_0(_this__u8e3s4, LinkedHashSet_init_$Create$()));
}
function reversed(_this__u8e3s4) {
  var tmp;
  if (isInterface(_this__u8e3s4, Collection)) {
    tmp = _this__u8e3s4.m() <= 1;
  } else {
    tmp = false;
  }
  if (tmp)
    return toList_1(_this__u8e3s4);
  var list = toMutableList_0(_this__u8e3s4);
  reverse(list);
  return list;
}
function toDoubleArray(_this__u8e3s4) {
  var result = new Float64Array(_this__u8e3s4.m());
  var index = 0;
  var _iterator__ex2g4s = _this__u8e3s4.j();
  while (_iterator__ex2g4s.k()) {
    var element = _iterator__ex2g4s.l();
    var _unary__edvuaz = index;
    index = _unary__edvuaz + 1 | 0;
    result[_unary__edvuaz] = element;
  }
  return result;
}
function maxOrNull_0(_this__u8e3s4) {
  var iterator = _this__u8e3s4.j();
  if (!iterator.k())
    return null;
  var max = iterator.l();
  while (iterator.k()) {
    var e = iterator.l();
    // Inline function 'kotlin.comparisons.maxOf' call
    var a = max;
    max = Math.max(a, e);
  }
  return max;
}
function toList_1(_this__u8e3s4) {
  if (isInterface(_this__u8e3s4, Collection)) {
    var tmp;
    switch (_this__u8e3s4.m()) {
      case 0:
        tmp = emptyList();
        break;
      case 1:
        var tmp_0;
        if (isInterface(_this__u8e3s4, KtList)) {
          tmp_0 = _this__u8e3s4.n(0);
        } else {
          tmp_0 = _this__u8e3s4.j().l();
        }

        tmp = listOf(tmp_0);
        break;
      default:
        tmp = toMutableList_1(_this__u8e3s4);
        break;
    }
    return tmp;
  }
  return optimizeReadOnlyList(toMutableList_0(_this__u8e3s4));
}
function toMutableList_0(_this__u8e3s4) {
  if (isInterface(_this__u8e3s4, Collection))
    return toMutableList_1(_this__u8e3s4);
  return toCollection_0(_this__u8e3s4, ArrayList_init_$Create$());
}
function indexOf_0(_this__u8e3s4, element) {
  if (isInterface(_this__u8e3s4, KtList))
    return _this__u8e3s4.s(element);
  var index = 0;
  var _iterator__ex2g4s = _this__u8e3s4.j();
  while (_iterator__ex2g4s.k()) {
    var item = _iterator__ex2g4s.l();
    checkIndexOverflow(index);
    if (equals(element, item))
      return index;
    index = index + 1 | 0;
  }
  return -1;
}
function sortedWith(_this__u8e3s4, comparator) {
  if (isInterface(_this__u8e3s4, Collection)) {
    if (_this__u8e3s4.m() <= 1)
      return toList_1(_this__u8e3s4);
    // Inline function 'kotlin.collections.toTypedArray' call
    var tmp = copyToArray(_this__u8e3s4);
    // Inline function 'kotlin.apply' call
    var this_0 = isArray(tmp) ? tmp : THROW_CCE();
    sortWith(this_0, comparator);
    return asList(this_0);
  }
  // Inline function 'kotlin.apply' call
  var this_1 = toMutableList_0(_this__u8e3s4);
  sortWith_0(this_1, comparator);
  return this_1;
}
function last_0(_this__u8e3s4) {
  if (isInterface(_this__u8e3s4, KtList))
    return last(_this__u8e3s4);
  else {
    var iterator = _this__u8e3s4.j();
    if (!iterator.k())
      throw NoSuchElementException_init_$Create$_0('Collection is empty.');
    var last_0 = iterator.l();
    while (iterator.k())
      last_0 = iterator.l();
    return last_0;
  }
}
function toMutableSet(_this__u8e3s4) {
  var tmp;
  if (isInterface(_this__u8e3s4, Collection)) {
    tmp = LinkedHashSet_init_$Create$_0(_this__u8e3s4);
  } else {
    tmp = toCollection_0(_this__u8e3s4, LinkedHashSet_init_$Create$());
  }
  return tmp;
}
function toCollection_0(_this__u8e3s4, destination) {
  var _iterator__ex2g4s = _this__u8e3s4.j();
  while (_iterator__ex2g4s.k()) {
    var item = _iterator__ex2g4s.l();
    destination.i(item);
  }
  return destination;
}
function toMutableList_1(_this__u8e3s4) {
  return ArrayList_init_$Create$_1(_this__u8e3s4);
}
function asSequence(_this__u8e3s4) {
  // Inline function 'kotlin.sequences.Sequence' call
  return new asSequence$$inlined$Sequence$1(_this__u8e3s4);
}
function asSequence$$inlined$Sequence$1($this_asSequence) {
  this.t_1 = $this_asSequence;
}
protoOf(asSequence$$inlined$Sequence$1).j = function () {
  return this.t_1.j();
};
function until(_this__u8e3s4, to) {
  if (to <= -2147483648)
    return Companion_getInstance_8().u_1;
  return numberRangeToNumber(_this__u8e3s4, to - 1 | 0);
}
function downTo(_this__u8e3s4, to) {
  return Companion_instance_9.v(_this__u8e3s4, to, -1);
}
function coerceAtMost(_this__u8e3s4, maximumValue) {
  return _this__u8e3s4 > maximumValue ? maximumValue : _this__u8e3s4;
}
function coerceAtLeast(_this__u8e3s4, minimumValue) {
  return _this__u8e3s4 < minimumValue ? minimumValue : _this__u8e3s4;
}
function coerceIn(_this__u8e3s4, minimumValue, maximumValue) {
  if (compare(minimumValue, maximumValue) > 0)
    throw IllegalArgumentException_init_$Create$_0('Cannot coerce value to an empty range: maximum ' + maximumValue.toString() + ' is less than minimum ' + minimumValue.toString() + '.');
  if (compare(_this__u8e3s4, minimumValue) < 0)
    return minimumValue;
  if (compare(_this__u8e3s4, maximumValue) > 0)
    return maximumValue;
  return _this__u8e3s4;
}
function coerceIn_0(_this__u8e3s4, minimumValue, maximumValue) {
  if (minimumValue > maximumValue)
    throw IllegalArgumentException_init_$Create$_0('Cannot coerce value to an empty range: maximum ' + maximumValue + ' is less than minimum ' + minimumValue + '.');
  if (_this__u8e3s4 < minimumValue)
    return minimumValue;
  if (_this__u8e3s4 > maximumValue)
    return maximumValue;
  return _this__u8e3s4;
}
function coerceIn_1(_this__u8e3s4, minimumValue, maximumValue) {
  if (minimumValue > maximumValue)
    throw IllegalArgumentException_init_$Create$_0('Cannot coerce value to an empty range: maximum ' + maximumValue + ' is less than minimum ' + minimumValue + '.');
  if (_this__u8e3s4 < minimumValue)
    return minimumValue;
  if (_this__u8e3s4 > maximumValue)
    return maximumValue;
  return _this__u8e3s4;
}
function coerceAtMost_0(_this__u8e3s4, maximumValue) {
  return _this__u8e3s4 > maximumValue ? maximumValue : _this__u8e3s4;
}
function coerceAtLeast_0(_this__u8e3s4, minimumValue) {
  return compare(_this__u8e3s4, minimumValue) < 0 ? minimumValue : _this__u8e3s4;
}
function coerceAtLeast_1(_this__u8e3s4, minimumValue) {
  return _this__u8e3s4 < minimumValue ? minimumValue : _this__u8e3s4;
}
function asIterable(_this__u8e3s4) {
  // Inline function 'kotlin.collections.Iterable' call
  return new asIterable$$inlined$Iterable$1(_this__u8e3s4);
}
function map(_this__u8e3s4, transform) {
  return new TransformingSequence(_this__u8e3s4, transform);
}
function asIterable$$inlined$Iterable$1($this_asIterable) {
  this.w_1 = $this_asIterable;
}
protoOf(asIterable$$inlined$Iterable$1).j = function () {
  return this.w_1.j();
};
function _Char___init__impl__6a9atx(value) {
  return value;
}
function _get_value__a43j40($this) {
  return $this;
}
function Char__compareTo_impl_ypi4mb($this, other) {
  return _get_value__a43j40($this) - _get_value__a43j40(other) | 0;
}
function Char__minus_impl_a2frrh($this, other) {
  return _get_value__a43j40($this) - _get_value__a43j40(other) | 0;
}
function Char__toInt_impl_vasixd($this) {
  return _get_value__a43j40($this);
}
function toString($this) {
  // Inline function 'kotlin.js.unsafeCast' call
  return String.fromCharCode(_get_value__a43j40($this));
}
function Char() {
}
function Collection() {
}
function KtSet() {
}
function KtList() {
}
function Entry() {
}
function KtMap() {
}
function Companion() {
}
var Companion_instance;
function Companion_getInstance() {
  return Companion_instance;
}
function Enum(name, ordinal) {
  this.d1_1 = name;
  this.e1_1 = ordinal;
}
protoOf(Enum).f1 = function (other) {
  return compareTo(this.e1_1, other.e1_1);
};
protoOf(Enum).d = function (other) {
  return this.f1(other instanceof Enum ? other : THROW_CCE());
};
protoOf(Enum).equals = function (other) {
  return this === other;
};
protoOf(Enum).hashCode = function () {
  return identityHashCode(this);
};
protoOf(Enum).toString = function () {
  return this.d1_1;
};
function toString_0(_this__u8e3s4) {
  var tmp1_elvis_lhs = _this__u8e3s4 == null ? null : toString_1(_this__u8e3s4);
  return tmp1_elvis_lhs == null ? 'null' : tmp1_elvis_lhs;
}
function Companion_0() {
  Companion_instance_0 = this;
  this.g1_1 = new Long(0, -2147483648);
  this.h1_1 = new Long(-1, 2147483647);
  this.i1_1 = 8;
  this.j1_1 = 64;
}
var Companion_instance_0;
function Companion_getInstance_0() {
  if (Companion_instance_0 == null)
    new Companion_0();
  return Companion_instance_0;
}
function Long(low, high) {
  Companion_getInstance_0();
  Number_0.call(this);
  this.k1_1 = low;
  this.l1_1 = high;
}
protoOf(Long).m1 = function (other) {
  return compare(this, other);
};
protoOf(Long).d = function (other) {
  return this.m1(other instanceof Long ? other : THROW_CCE());
};
protoOf(Long).toString = function () {
  return toStringImpl(this, 10);
};
protoOf(Long).equals = function (other) {
  var tmp;
  if (other instanceof Long) {
    tmp = equalsLong(this, other);
  } else {
    tmp = false;
  }
  return tmp;
};
protoOf(Long).hashCode = function () {
  return hashCode(this);
};
protoOf(Long).valueOf = function () {
  return toNumber(this);
};
function abs(_this__u8e3s4) {
  var tmp;
  // Inline function 'kotlin.js.internal.isNegative' call
  if (_this__u8e3s4 < 0) {
    // Inline function 'kotlin.js.internal.unaryMinus' call
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'kotlin.js.asDynamic' call
    tmp = -_this__u8e3s4;
  } else {
    tmp = _this__u8e3s4;
  }
  return tmp;
}
function FunctionAdapter() {
}
function booleanArray(size) {
  var tmp0 = 'BooleanArray';
  // Inline function 'withType' call
  var array = fillArrayVal(Array(size), false);
  array.$type$ = tmp0;
  // Inline function 'kotlin.js.unsafeCast' call
  return array;
}
function fillArrayVal(array, initValue) {
  var inductionVariable = 0;
  var last = array.length - 1 | 0;
  if (inductionVariable <= last)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      array[i] = initValue;
    }
     while (!(i === last));
  return array;
}
function longArray(size) {
  var tmp0 = 'LongArray';
  // Inline function 'withType' call
  var array = fillArrayVal(Array(size), new Long(0, 0));
  array.$type$ = tmp0;
  // Inline function 'kotlin.js.unsafeCast' call
  return array;
}
function charArrayOf(arr) {
  var tmp0 = 'CharArray';
  // Inline function 'withType' call
  var array = new Uint16Array(arr);
  array.$type$ = tmp0;
  // Inline function 'kotlin.js.unsafeCast' call
  return array;
}
function get_buf() {
  _init_properties_bitUtils_kt__nfcg4k();
  return buf;
}
var buf;
function get_bufFloat64() {
  _init_properties_bitUtils_kt__nfcg4k();
  return bufFloat64;
}
var bufFloat64;
var bufFloat32;
function get_bufInt32() {
  _init_properties_bitUtils_kt__nfcg4k();
  return bufInt32;
}
var bufInt32;
function get_lowIndex() {
  _init_properties_bitUtils_kt__nfcg4k();
  return lowIndex;
}
var lowIndex;
function get_highIndex() {
  _init_properties_bitUtils_kt__nfcg4k();
  return highIndex;
}
var highIndex;
function getNumberHashCode(obj) {
  _init_properties_bitUtils_kt__nfcg4k();
  // Inline function 'kotlin.js.jsBitwiseOr' call
  // Inline function 'kotlin.js.unsafeCast' call
  // Inline function 'kotlin.js.asDynamic' call
  if ((obj | 0) === obj) {
    return numberToInt(obj);
  }
  get_bufFloat64()[0] = obj;
  return imul_0(get_bufInt32()[get_highIndex()], 31) + get_bufInt32()[get_lowIndex()] | 0;
}
var properties_initialized_bitUtils_kt_i2bo3e;
function _init_properties_bitUtils_kt__nfcg4k() {
  if (!properties_initialized_bitUtils_kt_i2bo3e) {
    properties_initialized_bitUtils_kt_i2bo3e = true;
    buf = new ArrayBuffer(8);
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'kotlin.js.asDynamic' call
    bufFloat64 = new Float64Array(get_buf());
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'kotlin.js.asDynamic' call
    bufFloat32 = new Float32Array(get_buf());
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'kotlin.js.asDynamic' call
    bufInt32 = new Int32Array(get_buf());
    // Inline function 'kotlin.run' call
    get_bufFloat64()[0] = -1.0;
    lowIndex = !(get_bufInt32()[0] === 0) ? 1 : 0;
    highIndex = 1 - get_lowIndex() | 0;
  }
}
function get_ZERO() {
  _init_properties_boxedLong_kt__v24qrw();
  return ZERO;
}
var ZERO;
function get_ONE() {
  _init_properties_boxedLong_kt__v24qrw();
  return ONE;
}
var ONE;
function get_NEG_ONE() {
  _init_properties_boxedLong_kt__v24qrw();
  return NEG_ONE;
}
var NEG_ONE;
function get_MAX_VALUE() {
  _init_properties_boxedLong_kt__v24qrw();
  return MAX_VALUE;
}
var MAX_VALUE;
function get_MIN_VALUE() {
  _init_properties_boxedLong_kt__v24qrw();
  return MIN_VALUE;
}
var MIN_VALUE;
function get_TWO_PWR_24_() {
  _init_properties_boxedLong_kt__v24qrw();
  return TWO_PWR_24_;
}
var TWO_PWR_24_;
var longArrayClass;
function compare(_this__u8e3s4, other) {
  _init_properties_boxedLong_kt__v24qrw();
  if (equalsLong(_this__u8e3s4, other)) {
    return 0;
  }
  var thisNeg = isNegative(_this__u8e3s4);
  var otherNeg = isNegative(other);
  return thisNeg && !otherNeg ? -1 : !thisNeg && otherNeg ? 1 : isNegative(subtract(_this__u8e3s4, other)) ? -1 : 1;
}
function convertToInt(_this__u8e3s4) {
  _init_properties_boxedLong_kt__v24qrw();
  return _this__u8e3s4.k1_1;
}
function toNumber(_this__u8e3s4) {
  _init_properties_boxedLong_kt__v24qrw();
  return _this__u8e3s4.l1_1 * 4.294967296E9 + getLowBitsUnsigned(_this__u8e3s4);
}
function toStringImpl(_this__u8e3s4, radix) {
  _init_properties_boxedLong_kt__v24qrw();
  if (isZero(_this__u8e3s4)) {
    return '0';
  }
  if (isNegative(_this__u8e3s4)) {
    if (equalsLong(_this__u8e3s4, get_MIN_VALUE())) {
      var radixLong = fromInt(radix);
      var div = divide(_this__u8e3s4, radixLong);
      var rem = convertToInt(subtract(multiply(div, radixLong), _this__u8e3s4));
      var tmp = toStringImpl(div, radix);
      // Inline function 'kotlin.js.asDynamic' call
      // Inline function 'kotlin.js.unsafeCast' call
      return tmp + rem.toString(radix);
    } else {
      return '-' + toStringImpl(negate(_this__u8e3s4), radix);
    }
  }
  var digitsPerTime = radix === 2 ? 31 : radix <= 10 ? 9 : radix <= 21 ? 7 : radix <= 35 ? 6 : 5;
  var radixToPower = fromNumber(Math.pow(radix, digitsPerTime));
  var rem_0 = _this__u8e3s4;
  var result = '';
  while (true) {
    var remDiv = divide(rem_0, radixToPower);
    var intval = convertToInt(subtract(rem_0, multiply(remDiv, radixToPower)));
    // Inline function 'kotlin.js.asDynamic' call
    // Inline function 'kotlin.js.unsafeCast' call
    var digits = intval.toString(radix);
    rem_0 = remDiv;
    if (isZero(rem_0)) {
      return digits + result;
    } else {
      while (digits.length < digitsPerTime) {
        digits = '0' + digits;
      }
      result = digits + result;
    }
  }
}
function equalsLong(_this__u8e3s4, other) {
  _init_properties_boxedLong_kt__v24qrw();
  return _this__u8e3s4.l1_1 === other.l1_1 && _this__u8e3s4.k1_1 === other.k1_1;
}
function hashCode(l) {
  _init_properties_boxedLong_kt__v24qrw();
  return l.k1_1 ^ l.l1_1;
}
function fromInt(value) {
  _init_properties_boxedLong_kt__v24qrw();
  return new Long(value, value < 0 ? -1 : 0);
}
function isNegative(_this__u8e3s4) {
  _init_properties_boxedLong_kt__v24qrw();
  return _this__u8e3s4.l1_1 < 0;
}
function subtract(_this__u8e3s4, other) {
  _init_properties_boxedLong_kt__v24qrw();
  return add(_this__u8e3s4, negate(other));
}
function getLowBitsUnsigned(_this__u8e3s4) {
  _init_properties_boxedLong_kt__v24qrw();
  return _this__u8e3s4.k1_1 >= 0 ? _this__u8e3s4.k1_1 : 4.294967296E9 + _this__u8e3s4.k1_1;
}
function isZero(_this__u8e3s4) {
  _init_properties_boxedLong_kt__v24qrw();
  return _this__u8e3s4.l1_1 === 0 && _this__u8e3s4.k1_1 === 0;
}
function multiply(_this__u8e3s4, other) {
  _init_properties_boxedLong_kt__v24qrw();
  if (isZero(_this__u8e3s4)) {
    return get_ZERO();
  } else if (isZero(other)) {
    return get_ZERO();
  }
  if (equalsLong(_this__u8e3s4, get_MIN_VALUE())) {
    return isOdd(other) ? get_MIN_VALUE() : get_ZERO();
  } else if (equalsLong(other, get_MIN_VALUE())) {
    return isOdd(_this__u8e3s4) ? get_MIN_VALUE() : get_ZERO();
  }
  if (isNegative(_this__u8e3s4)) {
    var tmp;
    if (isNegative(other)) {
      tmp = multiply(negate(_this__u8e3s4), negate(other));
    } else {
      tmp = negate(multiply(negate(_this__u8e3s4), other));
    }
    return tmp;
  } else if (isNegative(other)) {
    return negate(multiply(_this__u8e3s4, negate(other)));
  }
  if (lessThan(_this__u8e3s4, get_TWO_PWR_24_()) && lessThan(other, get_TWO_PWR_24_())) {
    return fromNumber(toNumber(_this__u8e3s4) * toNumber(other));
  }
  var a48 = _this__u8e3s4.l1_1 >>> 16 | 0;
  var a32 = _this__u8e3s4.l1_1 & 65535;
  var a16 = _this__u8e3s4.k1_1 >>> 16 | 0;
  var a00 = _this__u8e3s4.k1_1 & 65535;
  var b48 = other.l1_1 >>> 16 | 0;
  var b32 = other.l1_1 & 65535;
  var b16 = other.k1_1 >>> 16 | 0;
  var b00 = other.k1_1 & 65535;
  var c48 = 0;
  var c32 = 0;
  var c16 = 0;
  var c00 = 0;
  c00 = c00 + imul_0(a00, b00) | 0;
  c16 = c16 + (c00 >>> 16 | 0) | 0;
  c00 = c00 & 65535;
  c16 = c16 + imul_0(a16, b00) | 0;
  c32 = c32 + (c16 >>> 16 | 0) | 0;
  c16 = c16 & 65535;
  c16 = c16 + imul_0(a00, b16) | 0;
  c32 = c32 + (c16 >>> 16 | 0) | 0;
  c16 = c16 & 65535;
  c32 = c32 + imul_0(a32, b00) | 0;
  c48 = c48 + (c32 >>> 16 | 0) | 0;
  c32 = c32 & 65535;
  c32 = c32 + imul_0(a16, b16) | 0;
  c48 = c48 + (c32 >>> 16 | 0) | 0;
  c32 = c32 & 65535;
  c32 = c32 + imul_0(a00, b32) | 0;
  c48 = c48 + (c32 >>> 16 | 0) | 0;
  c32 = c32 & 65535;
  c48 = c48 + (((imul_0(a48, b00) + imul_0(a32, b16) | 0) + imul_0(a16, b32) | 0) + imul_0(a00, b48) | 0) | 0;
  c48 = c48 & 65535;
  return new Long(c16 << 16 | c00, c48 << 16 | c32);
}
function negate(_this__u8e3s4) {
  _init_properties_boxedLong_kt__v24qrw();
  return add(invert(_this__u8e3s4), new Long(1, 0));
}
function fromNumber(value) {
  _init_properties_boxedLong_kt__v24qrw();
  if (isNaN_0(value)) {
    return get_ZERO();
  } else if (value <= -9.223372036854776E18) {
    return get_MIN_VALUE();
  } else if (value + 1 >= 9.223372036854776E18) {
    return get_MAX_VALUE();
  } else if (value < 0) {
    return negate(fromNumber(-value));
  } else {
    var twoPwr32 = 4.294967296E9;
    // Inline function 'kotlin.js.jsBitwiseOr' call
    var tmp = value % twoPwr32 | 0;
    // Inline function 'kotlin.js.jsBitwiseOr' call
    var tmp$ret$1 = value / twoPwr32 | 0;
    return new Long(tmp, tmp$ret$1);
  }
}
function add(_this__u8e3s4, other) {
  _init_properties_boxedLong_kt__v24qrw();
  var a48 = _this__u8e3s4.l1_1 >>> 16 | 0;
  var a32 = _this__u8e3s4.l1_1 & 65535;
  var a16 = _this__u8e3s4.k1_1 >>> 16 | 0;
  var a00 = _this__u8e3s4.k1_1 & 65535;
  var b48 = other.l1_1 >>> 16 | 0;
  var b32 = other.l1_1 & 65535;
  var b16 = other.k1_1 >>> 16 | 0;
  var b00 = other.k1_1 & 65535;
  var c48 = 0;
  var c32 = 0;
  var c16 = 0;
  var c00 = 0;
  c00 = c00 + (a00 + b00 | 0) | 0;
  c16 = c16 + (c00 >>> 16 | 0) | 0;
  c00 = c00 & 65535;
  c16 = c16 + (a16 + b16 | 0) | 0;
  c32 = c32 + (c16 >>> 16 | 0) | 0;
  c16 = c16 & 65535;
  c32 = c32 + (a32 + b32 | 0) | 0;
  c48 = c48 + (c32 >>> 16 | 0) | 0;
  c32 = c32 & 65535;
  c48 = c48 + (a48 + b48 | 0) | 0;
  c48 = c48 & 65535;
  return new Long(c16 << 16 | c00, c48 << 16 | c32);
}
function isOdd(_this__u8e3s4) {
  _init_properties_boxedLong_kt__v24qrw();
  return (_this__u8e3s4.k1_1 & 1) === 1;
}
function lessThan(_this__u8e3s4, other) {
  _init_properties_boxedLong_kt__v24qrw();
  return compare(_this__u8e3s4, other) < 0;
}
function invert(_this__u8e3s4) {
  _init_properties_boxedLong_kt__v24qrw();
  return new Long(~_this__u8e3s4.k1_1, ~_this__u8e3s4.l1_1);
}
function divide(_this__u8e3s4, other) {
  _init_properties_boxedLong_kt__v24qrw();
  if (isZero(other)) {
    throw Exception_init_$Create$_0('division by zero');
  } else if (isZero(_this__u8e3s4)) {
    return get_ZERO();
  }
  if (equalsLong(_this__u8e3s4, get_MIN_VALUE())) {
    if (equalsLong(other, get_ONE()) || equalsLong(other, get_NEG_ONE())) {
      return get_MIN_VALUE();
    } else if (equalsLong(other, get_MIN_VALUE())) {
      return get_ONE();
    } else {
      var halfThis = shiftRight(_this__u8e3s4, 1);
      var approx = shiftLeft(divide(halfThis, other), 1);
      if (equalsLong(approx, get_ZERO())) {
        return isNegative(other) ? get_ONE() : get_NEG_ONE();
      } else {
        var rem = subtract(_this__u8e3s4, multiply(other, approx));
        return add(approx, divide(rem, other));
      }
    }
  } else if (equalsLong(other, get_MIN_VALUE())) {
    return get_ZERO();
  }
  if (isNegative(_this__u8e3s4)) {
    var tmp;
    if (isNegative(other)) {
      tmp = divide(negate(_this__u8e3s4), negate(other));
    } else {
      tmp = negate(divide(negate(_this__u8e3s4), other));
    }
    return tmp;
  } else if (isNegative(other)) {
    return negate(divide(_this__u8e3s4, negate(other)));
  }
  var res = get_ZERO();
  var rem_0 = _this__u8e3s4;
  while (greaterThanOrEqual(rem_0, other)) {
    var approxDouble = toNumber(rem_0) / toNumber(other);
    var approx2 = Math.max(1.0, Math.floor(approxDouble));
    var log2 = Math.ceil(Math.log(approx2) / Math.LN2);
    var delta = log2 <= 48 ? 1.0 : Math.pow(2.0, log2 - 48);
    var approxRes = fromNumber(approx2);
    var approxRem = multiply(approxRes, other);
    while (isNegative(approxRem) || greaterThan(approxRem, rem_0)) {
      approx2 = approx2 - delta;
      approxRes = fromNumber(approx2);
      approxRem = multiply(approxRes, other);
    }
    if (isZero(approxRes)) {
      approxRes = get_ONE();
    }
    res = add(res, approxRes);
    rem_0 = subtract(rem_0, approxRem);
  }
  return res;
}
function shiftRight(_this__u8e3s4, numBits) {
  _init_properties_boxedLong_kt__v24qrw();
  var numBits_0 = numBits & 63;
  if (numBits_0 === 0) {
    return _this__u8e3s4;
  } else {
    if (numBits_0 < 32) {
      return new Long(_this__u8e3s4.k1_1 >>> numBits_0 | 0 | _this__u8e3s4.l1_1 << (32 - numBits_0 | 0), _this__u8e3s4.l1_1 >> numBits_0);
    } else {
      return new Long(_this__u8e3s4.l1_1 >> (numBits_0 - 32 | 0), _this__u8e3s4.l1_1 >= 0 ? 0 : -1);
    }
  }
}
function shiftLeft(_this__u8e3s4, numBits) {
  _init_properties_boxedLong_kt__v24qrw();
  var numBits_0 = numBits & 63;
  if (numBits_0 === 0) {
    return _this__u8e3s4;
  } else {
    if (numBits_0 < 32) {
      return new Long(_this__u8e3s4.k1_1 << numBits_0, _this__u8e3s4.l1_1 << numBits_0 | (_this__u8e3s4.k1_1 >>> (32 - numBits_0 | 0) | 0));
    } else {
      return new Long(0, _this__u8e3s4.k1_1 << (numBits_0 - 32 | 0));
    }
  }
}
function greaterThan(_this__u8e3s4, other) {
  _init_properties_boxedLong_kt__v24qrw();
  return compare(_this__u8e3s4, other) > 0;
}
function greaterThanOrEqual(_this__u8e3s4, other) {
  _init_properties_boxedLong_kt__v24qrw();
  return compare(_this__u8e3s4, other) >= 0;
}
function modulo(_this__u8e3s4, other) {
  _init_properties_boxedLong_kt__v24qrw();
  return subtract(_this__u8e3s4, multiply(divide(_this__u8e3s4, other), other));
}
function bitwiseAnd(_this__u8e3s4, other) {
  _init_properties_boxedLong_kt__v24qrw();
  return new Long(_this__u8e3s4.k1_1 & other.k1_1, _this__u8e3s4.l1_1 & other.l1_1);
}
function shiftRightUnsigned(_this__u8e3s4, numBits) {
  _init_properties_boxedLong_kt__v24qrw();
  var numBits_0 = numBits & 63;
  if (numBits_0 === 0) {
    return _this__u8e3s4;
  } else {
    if (numBits_0 < 32) {
      return new Long(_this__u8e3s4.k1_1 >>> numBits_0 | 0 | _this__u8e3s4.l1_1 << (32 - numBits_0 | 0), _this__u8e3s4.l1_1 >>> numBits_0 | 0);
    } else {
      var tmp;
      if (numBits_0 === 32) {
        tmp = new Long(_this__u8e3s4.l1_1, 0);
      } else {
        tmp = new Long(_this__u8e3s4.l1_1 >>> (numBits_0 - 32 | 0) | 0, 0);
      }
      return tmp;
    }
  }
}
function numberToLong(a) {
  _init_properties_boxedLong_kt__v24qrw();
  var tmp;
  if (a instanceof Long) {
    tmp = a;
  } else {
    tmp = fromNumber(a);
  }
  return tmp;
}
function isLongArray(a) {
  _init_properties_boxedLong_kt__v24qrw();
  return isJsArray(a) && a.$type$ === 'LongArray';
}
function longArrayClass$lambda(it) {
  _init_properties_boxedLong_kt__v24qrw();
  return !(it == null) ? isLongArray(it) : false;
}
var properties_initialized_boxedLong_kt_lfwt2;
function _init_properties_boxedLong_kt__v24qrw() {
  if (!properties_initialized_boxedLong_kt_lfwt2) {
    properties_initialized_boxedLong_kt_lfwt2 = true;
    ZERO = fromInt(0);
    ONE = fromInt(1);
    NEG_ONE = fromInt(-1);
    MAX_VALUE = new Long(-1, 2147483647);
    MIN_VALUE = new Long(0, -2147483648);
    TWO_PWR_24_ = fromInt(16777216);
    // Inline function 'kotlin.js.unsafeCast' call
    var tmp = Array;
    longArrayClass = new PrimitiveKClassImpl(tmp, 'LongArray', longArrayClass$lambda);
  }
}
function charSequenceGet(a, index) {
  var tmp;
  if (isString(a)) {
    tmp = charCodeAt(a, index);
  } else {
    tmp = a.b(index);
  }
  return tmp;
}
function isString(a) {
  return typeof a === 'string';
}
function charCodeAt(_this__u8e3s4, index) {
  // Inline function 'kotlin.js.asDynamic' call
  return _this__u8e3s4.charCodeAt(index);
}
function charSequenceLength(a) {
  var tmp;
  if (isString(a)) {
    // Inline function 'kotlin.js.asDynamic' call
    // Inline function 'kotlin.js.unsafeCast' call
    tmp = a.length;
  } else {
    tmp = a.a();
  }
  return tmp;
}
function charSequenceSubSequence(a, startIndex, endIndex) {
  var tmp;
  if (isString(a)) {
    tmp = substring(a, startIndex, endIndex);
  } else {
    tmp = a.c(startIndex, endIndex);
  }
  return tmp;
}
function arrayToString(array) {
  return joinToString(array, ', ', '[', ']', VOID, VOID, arrayToString$lambda);
}
function contentEqualsInternal(_this__u8e3s4, other) {
  // Inline function 'kotlin.js.asDynamic' call
  var a = _this__u8e3s4;
  // Inline function 'kotlin.js.asDynamic' call
  var b = other;
  if (a === b)
    return true;
  if (a == null || b == null || !isArrayish(b) || a.length != b.length)
    return false;
  var inductionVariable = 0;
  var last = a.length;
  if (inductionVariable < last)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      if (!equals(a[i], b[i])) {
        return false;
      }
    }
     while (inductionVariable < last);
  return true;
}
function contentHashCodeInternal(_this__u8e3s4) {
  // Inline function 'kotlin.js.asDynamic' call
  var a = _this__u8e3s4;
  if (a == null)
    return 0;
  var result = 1;
  var inductionVariable = 0;
  var last = a.length;
  if (inductionVariable < last)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      result = imul_0(result, 31) + hashCode_0(a[i]) | 0;
    }
     while (inductionVariable < last);
  return result;
}
function arrayToString$lambda(it) {
  return toString_1(it);
}
function compareTo(a, b) {
  var tmp;
  switch (typeof a) {
    case 'number':
      var tmp_0;
      if (typeof b === 'number') {
        tmp_0 = doubleCompareTo(a, b);
      } else {
        if (b instanceof Long) {
          tmp_0 = doubleCompareTo(a, toNumber(b));
        } else {
          tmp_0 = primitiveCompareTo(a, b);
        }
      }

      tmp = tmp_0;
      break;
    case 'string':
    case 'boolean':
    case 'bigint':
      tmp = primitiveCompareTo(a, b);
      break;
    default:
      tmp = compareToDoNotIntrinsicify(a, b);
      break;
  }
  return tmp;
}
function doubleCompareTo(a, b) {
  var tmp;
  if (a < b) {
    tmp = -1;
  } else if (a > b) {
    tmp = 1;
  } else if (a === b) {
    var tmp_0;
    if (a !== 0) {
      tmp_0 = 0;
    } else {
      // Inline function 'kotlin.js.asDynamic' call
      var ia = 1 / a;
      var tmp_1;
      // Inline function 'kotlin.js.asDynamic' call
      if (ia === 1 / b) {
        tmp_1 = 0;
      } else {
        if (ia < 0) {
          tmp_1 = -1;
        } else {
          tmp_1 = 1;
        }
      }
      tmp_0 = tmp_1;
    }
    tmp = tmp_0;
  } else if (a !== a) {
    tmp = b !== b ? 0 : 1;
  } else {
    tmp = -1;
  }
  return tmp;
}
function primitiveCompareTo(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}
function compareToDoNotIntrinsicify(a, b) {
  return a.d(b);
}
function identityHashCode(obj) {
  return getObjectHashCode(obj);
}
function objectCreate(proto) {
  proto = proto === VOID ? null : proto;
  return Object.create(proto);
}
function defineProp(obj, name, getter, setter, enumerable) {
  return Object.defineProperty(obj, name, {configurable: true, get: getter, set: setter, enumerable: enumerable});
}
function getObjectHashCode(obj) {
  // Inline function 'kotlin.js.jsIn' call
  if (!('kotlinHashCodeValue$' in obj)) {
    var hash = calculateRandomHash();
    var descriptor = new Object();
    descriptor.value = hash;
    descriptor.enumerable = false;
    Object.defineProperty(obj, 'kotlinHashCodeValue$', descriptor);
  }
  // Inline function 'kotlin.js.unsafeCast' call
  return obj['kotlinHashCodeValue$'];
}
function calculateRandomHash() {
  // Inline function 'kotlin.js.jsBitwiseOr' call
  return Math.random() * 4.294967296E9 | 0;
}
function toString_1(o) {
  var tmp;
  if (o == null) {
    tmp = 'null';
  } else if (isArrayish(o)) {
    tmp = '[...]';
  } else if (!(typeof o.toString === 'function')) {
    tmp = anyToString(o);
  } else {
    // Inline function 'kotlin.js.unsafeCast' call
    tmp = o.toString();
  }
  return tmp;
}
function anyToString(o) {
  return Object.prototype.toString.call(o);
}
function equals(obj1, obj2) {
  if (obj1 == null) {
    return obj2 == null;
  }
  if (obj2 == null) {
    return false;
  }
  if (typeof obj1 === 'object' && typeof obj1.equals === 'function') {
    return obj1.equals(obj2);
  }
  if (obj1 !== obj1) {
    return obj2 !== obj2;
  }
  if (typeof obj1 === 'number' && typeof obj2 === 'number') {
    var tmp;
    if (obj1 === obj2) {
      var tmp_0;
      if (obj1 !== 0) {
        tmp_0 = true;
      } else {
        // Inline function 'kotlin.js.asDynamic' call
        var tmp_1 = 1 / obj1;
        // Inline function 'kotlin.js.asDynamic' call
        tmp_0 = tmp_1 === 1 / obj2;
      }
      tmp = tmp_0;
    } else {
      tmp = false;
    }
    return tmp;
  }
  if (isCallableReference(obj1) && isCallableReference(obj2)) {
    if (obj1 === obj2)
      return true;
    if (obj1.$id != obj2.$id)
      return false;
    if (obj1.$flags != obj2.$flags)
      return false;
    if (obj1.$arity != obj2.$arity)
      return false;
    if (obj1.$bound == null && obj2.$bound == null)
      return true;
    if (obj1.$bound === obj2.$bound)
      return true;
    if (!isJsArray(obj1.$bound) || !isJsArray(obj2.$bound))
      return false;
    // Inline function 'kotlin.js.unsafeCast' call
    var bound1 = obj1.$bound;
    // Inline function 'kotlin.js.unsafeCast' call
    var bound2 = obj2.$bound;
    return contentEqualsInternal(bound1, bound2);
  }
  return obj1 === obj2;
}
function hashCode_0(obj) {
  if (obj == null)
    return 0;
  var typeOf = typeof obj;
  var tmp;
  switch (typeOf) {
    case 'object':
      tmp = 'function' === typeof obj.hashCode ? obj.hashCode() : getObjectHashCode(obj);
      break;
    case 'function':
      tmp = isCallableReference(obj) ? getCallableReferenceHashCode(obj) : getObjectHashCode(obj);
      break;
    case 'number':
      tmp = getNumberHashCode(obj);
      break;
    case 'boolean':
      // Inline function 'kotlin.js.unsafeCast' call

      tmp = getBooleanHashCode(obj);
      break;
    case 'string':
      tmp = getStringHashCode(String(obj));
      break;
    case 'bigint':
      // Inline function 'kotlin.js.unsafeCast' call

      tmp = getBigIntHashCode(obj);
      break;
    case 'symbol':
      tmp = getSymbolHashCode(obj);
      break;
    default:
      tmp = function () {
        throw new Error('Unexpected typeof `' + typeOf + '`');
      }();
      break;
  }
  return tmp;
}
function getCallableReferenceHashCode(obj) {
  // Inline function 'kotlin.js.unsafeCast' call
  var hash = obj.$flags;
  hash = imul_0(31, hash) + hashCode_0(obj.$id) | 0;
  var tmp = imul_0(31, hash);
  var tmp0_elvis_lhs = obj.$arity;
  // Inline function 'kotlin.js.unsafeCast' call
  hash = tmp + (tmp0_elvis_lhs == null ? -1 : tmp0_elvis_lhs) | 0;
  var bound = obj.$bound;
  if (bound != null && isJsArray(bound)) {
    // Inline function 'kotlin.js.unsafeCast' call
    var boundArray = bound;
    hash = imul_0(31, hash) + contentHashCodeInternal(boundArray) | 0;
  }
  return hash;
}
function getBooleanHashCode(value) {
  return value ? 1231 : 1237;
}
function getStringHashCode(str) {
  var hash = 0;
  var length = str.length;
  var inductionVariable = 0;
  var last = length - 1 | 0;
  if (inductionVariable <= last)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      // Inline function 'kotlin.js.asDynamic' call
      var code = str.charCodeAt(i);
      hash = imul_0(hash, 31) + code | 0;
    }
     while (!(i === last));
  return hash;
}
function getBigIntHashCode(value) {
  var shiftNumber = BigInt(32);
  var mask = BigInt(4.294967295E9);
  var bigNumber = abs(value);
  var hashCode = 0;
  var tmp;
  // Inline function 'kotlin.js.internal.isNegative' call
  if (value < 0) {
    tmp = -1;
  } else {
    tmp = 1;
  }
  var signum = tmp;
  $l$loop: while (true) {
    // Inline function 'kotlin.js.internal.isZero' call
    if (!!(bigNumber == 0)) {
      break $l$loop;
    }
    // Inline function 'kotlin.js.internal.and' call
    // Inline function 'kotlin.js.jsBitwiseAnd' call
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'kotlin.js.asDynamic' call
    // Inline function 'kotlin.js.internal.toNumber' call
    var self_0 = bigNumber & mask;
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'kotlin.js.asDynamic' call
    var chunk = Number(self_0);
    hashCode = imul_0(31, hashCode) + chunk | 0;
    // Inline function 'kotlin.js.internal.shr' call
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'kotlin.js.asDynamic' call
    bigNumber = bigNumber >> shiftNumber;
  }
  return imul_0(hashCode, signum);
}
function getSymbolHashCode(value) {
  var hashCodeMap = symbolIsSharable(value) ? getSymbolMap() : getSymbolWeakMap();
  var cachedHashCode = hashCodeMap.get(value);
  if (cachedHashCode !== VOID)
    return cachedHashCode;
  var hash = calculateRandomHash();
  hashCodeMap.set(value, hash);
  return hash;
}
function symbolIsSharable(symbol) {
  return Symbol.keyFor(symbol) != VOID;
}
function getSymbolMap() {
  if (symbolMap === VOID) {
    symbolMap = new Map();
  }
  return symbolMap;
}
function getSymbolWeakMap() {
  if (symbolWeakMap === VOID) {
    symbolWeakMap = new WeakMap();
  }
  return symbolWeakMap;
}
var symbolMap;
var symbolWeakMap;
function unboxIntrinsic(x) {
  // Inline function 'kotlin.error' call
  var message = 'Should be lowered';
  throw IllegalStateException_init_$Create$_0(toString_1(message));
}
function captureStack(instance, constructorFunction) {
  if (Error.captureStackTrace != null) {
    Error.captureStackTrace(instance, constructorFunction);
  } else {
    // Inline function 'kotlin.js.asDynamic' call
    instance.stack = (new Error()).stack;
  }
}
function protoOf(constructor) {
  return constructor.prototype;
}
function defineMessage(message, cause) {
  var tmp;
  if (isUndefined(message)) {
    var tmp_0;
    if (isUndefined(cause)) {
      tmp_0 = message;
    } else {
      var tmp1_elvis_lhs = cause == null ? null : cause.toString();
      tmp_0 = tmp1_elvis_lhs == null ? VOID : tmp1_elvis_lhs;
    }
    tmp = tmp_0;
  } else {
    tmp = message == null ? VOID : message;
  }
  return tmp;
}
function isUndefined(value) {
  return value === VOID;
}
function extendThrowable(this_, message, cause) {
  defineFieldOnInstance(this_, 'message', defineMessage(message, cause));
  defineFieldOnInstance(this_, 'cause', cause);
  defineFieldOnInstance(this_, 'name', Object.getPrototypeOf(this_).constructor.name);
}
function defineFieldOnInstance(this_, name, value) {
  Object.defineProperty(this_, name, {configurable: true, writable: true, value: value});
}
function noWhenBranchMatchedException() {
  throw NoWhenBranchMatchedException_init_$Create$();
}
function THROW_NPE() {
  throw NullPointerException_init_$Create$();
}
function THROW_CCE() {
  throw ClassCastException_init_$Create$();
}
function ensureNotNull(v) {
  var tmp;
  if (v == null) {
    THROW_NPE();
  } else {
    tmp = v;
  }
  return tmp;
}
function jsGenerateInterfaceSymbol() {
  return generateInterfaceSymbolById();
}
function createMetadata(kind, name, defaultConstructor, associatedObjectKey, associatedObjects, suspendArity) {
  var undef = VOID;
  return {kind: kind, simpleName: name, associatedObjectKey: associatedObjectKey, associatedObjects: associatedObjects, suspendArity: suspendArity, $kClass$: undef, defaultConstructor: defaultConstructor};
}
function initMetadataForClass(ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects) {
  var kind = 'class';
  initMetadataFor(kind, ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects);
}
function initMetadataFor(kind, ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects) {
  if (!(parent == null)) {
    ctor.prototype = Object.create(parent.prototype);
    ctor.prototype.constructor = ctor;
  }
  var metadata = createMetadata(kind, name, defaultConstructor, associatedObjectKey, associatedObjects, suspendArity);
  ctor.$metadata$ = metadata;
  var prototype = ctor.prototype;
  if (!(interfaces == null)) {
    var inductionVariable = 0;
    var last = interfaces.length;
    while (inductionVariable < last) {
      var i = interfaces[inductionVariable];
      inductionVariable = inductionVariable + 1 | 0;
      Object.assign(prototype, i.prototype);
      prototype[i.Symbol] = true;
    }
  }
  if (kind === 'interface') {
    ctor.Symbol = generateInterfaceSymbolById();
  }
}
function generateInterfaceSymbolById() {
  return '#__interface_' + generateInterfaceId();
}
function generateInterfaceId() {
  if (globalInterfaceId === VOID) {
    globalInterfaceId = 0;
  }
  // Inline function 'kotlin.js.unsafeCast' call
  globalInterfaceId = globalInterfaceId + 1 | 0;
  return globalInterfaceId;
}
var globalInterfaceId;
function initMetadataForObject(ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects) {
  var kind = 'object';
  initMetadataFor(kind, ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects);
}
function initMetadataForInterface(ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects) {
  var kind = 'interface';
  initMetadataFor(kind, ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects);
}
function initMetadataForLambda(ctor, parent, interfaces, suspendArity) {
  initMetadataForClass(ctor, 'Lambda', VOID, parent, interfaces, suspendArity, VOID, VOID);
}
function initMetadataForCoroutine(ctor, parent, interfaces, suspendArity) {
  initMetadataForClass(ctor, 'Coroutine', VOID, parent, interfaces, suspendArity, VOID, VOID);
}
function initMetadataForFunctionReference(ctor, parent, interfaces, suspendArity) {
  initMetadataForClass(ctor, 'FunctionReference', VOID, parent, interfaces, suspendArity, VOID, VOID);
}
function initMetadataForCompanion(ctor, parent, interfaces, suspendArity) {
  initMetadataForObject(ctor, 'Companion', VOID, parent, interfaces, suspendArity, VOID, VOID);
}
function toByte(a) {
  // Inline function 'kotlin.js.unsafeCast' call
  return a << 24 >> 24;
}
function numberToInt(a) {
  var tmp;
  if (a instanceof Long) {
    tmp = convertToInt(a);
  } else {
    tmp = doubleToInt(a);
  }
  return tmp;
}
function doubleToInt(a) {
  var tmp;
  if (a > 2147483647) {
    tmp = 2147483647;
  } else if (a < -2147483648) {
    tmp = -2147483648;
  } else {
    // Inline function 'kotlin.js.jsBitwiseOr' call
    tmp = a | 0;
  }
  return tmp;
}
function numberToDouble(a) {
  // Inline function 'kotlin.js.unsafeCast' call
  return Number(a);
}
function numberRangeToNumber(start, endInclusive) {
  return new IntRange(start, endInclusive);
}
function isArrayish(o) {
  return isJsArray(o) || isView(o);
}
function isJsArray(obj) {
  // Inline function 'kotlin.js.unsafeCast' call
  return Array.isArray(obj);
}
function isCallableReference(value) {
  return typeof value === 'function' && value.$flags != null && value.$arity != null;
}
function isInterface(obj, iface) {
  return obj[iface.Symbol] === true;
}
function isArray(obj) {
  var tmp;
  if (isJsArray(obj)) {
    // Inline function 'kotlin.js.asDynamic' call
    tmp = !obj.$type$;
  } else {
    tmp = false;
  }
  return tmp;
}
function isNumber(a) {
  var tmp;
  if (typeof a === 'number') {
    tmp = true;
  } else {
    tmp = a instanceof Long;
  }
  return tmp;
}
function isComparable(value) {
  var type = typeof value;
  return type === 'string' || type === 'boolean' || isNumber(value) || isInterface(value, Comparable);
}
function isCharSequence(value) {
  return typeof value === 'string' || isInterface(value, CharSequence);
}
function get_VOID() {
  _init_properties_void_kt__3zg9as();
  return VOID;
}
var VOID;
var properties_initialized_void_kt_e4ret2;
function _init_properties_void_kt__3zg9as() {
  if (!properties_initialized_void_kt_e4ret2) {
    properties_initialized_void_kt_e4ret2 = true;
    VOID = void 0;
  }
}
function fill(_this__u8e3s4, element, fromIndex, toIndex) {
  fromIndex = fromIndex === VOID ? 0 : fromIndex;
  toIndex = toIndex === VOID ? _this__u8e3s4.length : toIndex;
  Companion_instance_4.p1(fromIndex, toIndex, _this__u8e3s4.length);
  // Inline function 'kotlin.js.nativeFill' call
  // Inline function 'kotlin.js.asDynamic' call
  _this__u8e3s4.fill(element, fromIndex, toIndex);
}
function copyOf(_this__u8e3s4, newSize) {
  // Inline function 'kotlin.require' call
  if (!(newSize >= 0)) {
    var message = 'Invalid new array size: ' + newSize + '.';
    throw IllegalArgumentException_init_$Create$_0(toString_1(message));
  }
  var size = _this__u8e3s4.length;
  var tmp;
  if (newSize < 16 || size < 16) {
    tmp = fillFrom(_this__u8e3s4, new Int32Array(newSize));
  } else if (newSize > size) {
    // Inline function 'kotlin.also' call
    var this_0 = new Int32Array(newSize);
    // Inline function 'kotlin.js.asDynamic' call
    this_0.set(_this__u8e3s4);
    tmp = this_0;
  } else {
    // Inline function 'kotlin.js.asDynamic' call
    tmp = _this__u8e3s4.slice(0, newSize);
  }
  return tmp;
}
function copyOf_0(_this__u8e3s4, newSize) {
  // Inline function 'kotlin.require' call
  if (!(newSize >= 0)) {
    var message = 'Invalid new array size: ' + newSize + '.';
    throw IllegalArgumentException_init_$Create$_0(toString_1(message));
  }
  return arrayCopyResize(_this__u8e3s4, newSize, null);
}
function fill_0(_this__u8e3s4, element, fromIndex, toIndex) {
  fromIndex = fromIndex === VOID ? 0 : fromIndex;
  toIndex = toIndex === VOID ? _this__u8e3s4.length : toIndex;
  Companion_instance_4.p1(fromIndex, toIndex, _this__u8e3s4.length);
  // Inline function 'kotlin.js.nativeFill' call
  // Inline function 'kotlin.js.asDynamic' call
  _this__u8e3s4.fill(element, fromIndex, toIndex);
}
function copyOf_1(_this__u8e3s4, newSize) {
  // Inline function 'kotlin.require' call
  if (!(newSize >= 0)) {
    var message = 'Invalid new array size: ' + newSize + '.';
    throw IllegalArgumentException_init_$Create$_0(toString_1(message));
  }
  var size = _this__u8e3s4.length;
  var tmp;
  if (newSize < 16 || size < 16) {
    tmp = fillFrom(_this__u8e3s4, new Float32Array(newSize));
  } else if (newSize > size) {
    // Inline function 'kotlin.also' call
    var this_0 = new Float32Array(newSize);
    // Inline function 'kotlin.js.asDynamic' call
    this_0.set(_this__u8e3s4);
    tmp = this_0;
  } else {
    // Inline function 'kotlin.js.asDynamic' call
    tmp = _this__u8e3s4.slice(0, newSize);
  }
  return tmp;
}
function sort(_this__u8e3s4) {
  // Inline function 'kotlin.js.nativeSort' call
  var comparison = undefined;
  // Inline function 'kotlin.js.asDynamic' call
  _this__u8e3s4.sort(comparison);
}
function asList(_this__u8e3s4) {
  // Inline function 'kotlin.js.unsafeCast' call
  // Inline function 'kotlin.js.asDynamic' call
  return new ArrayList(_this__u8e3s4);
}
function toTypedArray(_this__u8e3s4) {
  return [].slice.call(_this__u8e3s4);
}
function sort_0(_this__u8e3s4) {
  if (_this__u8e3s4.length > 1) {
    sortArray(_this__u8e3s4);
  }
}
function sortWith(_this__u8e3s4, comparator) {
  if (_this__u8e3s4.length > 1) {
    sortArrayWith(_this__u8e3s4, comparator);
  }
}
function reverse(_this__u8e3s4) {
  var midPoint = (_this__u8e3s4.m() / 2 | 0) - 1 | 0;
  if (midPoint < 0)
    return Unit_instance;
  var reverseIndex = get_lastIndex_4(_this__u8e3s4);
  var inductionVariable = 0;
  if (inductionVariable <= midPoint)
    do {
      var index = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var tmp = _this__u8e3s4.n(index);
      _this__u8e3s4.q1(index, _this__u8e3s4.n(reverseIndex));
      _this__u8e3s4.q1(reverseIndex, tmp);
      reverseIndex = reverseIndex - 1 | 0;
    }
     while (!(index === midPoint));
}
function maxOf(a, other) {
  var max = a;
  var inductionVariable = 0;
  var last = other.length;
  while (inductionVariable < last) {
    var e = other[inductionVariable];
    inductionVariable = inductionVariable + 1 | 0;
    // Inline function 'kotlin.comparisons.maxOf' call
    var a_0 = max;
    max = Math.max(a_0, e);
  }
  return max;
}
function digitToIntImpl(_this__u8e3s4) {
  // Inline function 'kotlin.code' call
  var ch = Char__toInt_impl_vasixd(_this__u8e3s4);
  var index = binarySearchRange(Digit_getInstance().r1_1, ch);
  var diff = ch - Digit_getInstance().r1_1[index] | 0;
  return diff < 10 ? diff : -1;
}
function binarySearchRange(array, needle) {
  var bottom = 0;
  var top = array.length - 1 | 0;
  var middle = -1;
  var value = 0;
  while (bottom <= top) {
    middle = (bottom + top | 0) / 2 | 0;
    value = array[middle];
    if (needle > value)
      bottom = middle + 1 | 0;
    else if (needle === value)
      return middle;
    else
      top = middle - 1 | 0;
  }
  return middle - (needle < value ? 1 : 0) | 0;
}
function Digit() {
  Digit_instance = this;
  var tmp = this;
  // Inline function 'kotlin.intArrayOf' call
  tmp.r1_1 = new Int32Array([48, 1632, 1776, 1984, 2406, 2534, 2662, 2790, 2918, 3046, 3174, 3302, 3430, 3558, 3664, 3792, 3872, 4160, 4240, 6112, 6160, 6470, 6608, 6784, 6800, 6992, 7088, 7232, 7248, 42528, 43216, 43264, 43472, 43504, 43600, 44016, 65296]);
}
var Digit_instance;
function Digit_getInstance() {
  if (Digit_instance == null)
    new Digit();
  return Digit_instance;
}
function isWhitespaceImpl(_this__u8e3s4) {
  // Inline function 'kotlin.code' call
  var ch = Char__toInt_impl_vasixd(_this__u8e3s4);
  return (9 <= ch ? ch <= 13 : false) || (28 <= ch ? ch <= 32 : false) || ch === 160 || (ch > 4096 && (ch === 5760 || (8192 <= ch ? ch <= 8202 : false) || ch === 8232 || ch === 8233 || ch === 8239 || ch === 8287 || ch === 12288));
}
function Comparator() {
}
function isNaN_0(_this__u8e3s4) {
  return !(_this__u8e3s4 === _this__u8e3s4);
}
function takeHighestOneBit(_this__u8e3s4) {
  var tmp;
  if (_this__u8e3s4 === 0) {
    tmp = 0;
  } else {
    // Inline function 'kotlin.countLeadingZeroBits' call
    tmp = 1 << (31 - clz32(_this__u8e3s4) | 0);
  }
  return tmp;
}
function isFinite(_this__u8e3s4) {
  return !isInfinite(_this__u8e3s4) && !isNaN_1(_this__u8e3s4);
}
function isNaN_1(_this__u8e3s4) {
  return !(_this__u8e3s4 === _this__u8e3s4);
}
function isInfinite(_this__u8e3s4) {
  return _this__u8e3s4 === Infinity || _this__u8e3s4 === -Infinity;
}
function Unit() {
}
protoOf(Unit).toString = function () {
  return 'kotlin.Unit';
};
var Unit_instance;
function Unit_getInstance() {
  return Unit_instance;
}
function copyToArray(collection) {
  var tmp;
  // Inline function 'kotlin.js.asDynamic' call
  if (collection.toArray !== undefined) {
    // Inline function 'kotlin.js.asDynamic' call
    // Inline function 'kotlin.js.unsafeCast' call
    tmp = collection.toArray();
  } else {
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'kotlin.js.asDynamic' call
    tmp = collectionToArray(collection);
  }
  return tmp;
}
function checkIndexOverflow(index) {
  if (index < 0) {
    throwIndexOverflow();
  }
  return index;
}
function arrayCopy(source, destination, destinationOffset, startIndex, endIndex) {
  Companion_instance_4.p1(startIndex, endIndex, source.length);
  var rangeSize = endIndex - startIndex | 0;
  Companion_instance_4.p1(destinationOffset, destinationOffset + rangeSize | 0, destination.length);
  if (isView(destination) && isView(source)) {
    // Inline function 'kotlin.js.asDynamic' call
    var subrange = source.subarray(startIndex, endIndex);
    // Inline function 'kotlin.js.asDynamic' call
    destination.set(subrange, destinationOffset);
  } else {
    if (!(source === destination) || destinationOffset <= startIndex) {
      var inductionVariable = 0;
      if (inductionVariable < rangeSize)
        do {
          var index = inductionVariable;
          inductionVariable = inductionVariable + 1 | 0;
          destination[destinationOffset + index | 0] = source[startIndex + index | 0];
        }
         while (inductionVariable < rangeSize);
    } else {
      var inductionVariable_0 = rangeSize - 1 | 0;
      if (0 <= inductionVariable_0)
        do {
          var index_0 = inductionVariable_0;
          inductionVariable_0 = inductionVariable_0 + -1 | 0;
          destination[destinationOffset + index_0 | 0] = source[startIndex + index_0 | 0];
        }
         while (0 <= inductionVariable_0);
    }
  }
}
function collectionToArray(collection) {
  return collectionToArrayCommonImpl(collection);
}
function listOf(element) {
  // Inline function 'kotlin.arrayOf' call
  // Inline function 'kotlin.js.unsafeCast' call
  // Inline function 'kotlin.js.asDynamic' call
  var tmp$ret$0 = [element];
  return new ArrayList(tmp$ret$0);
}
function sort_1(_this__u8e3s4) {
  collectionsSort(_this__u8e3s4, naturalOrder());
}
function checkCountOverflow(count) {
  if (count < 0) {
    throwCountOverflow();
  }
  return count;
}
function setOf(element) {
  return hashSetOf([element]);
}
function mapCapacity(expectedSize) {
  return expectedSize;
}
function sortWith_0(_this__u8e3s4, comparator) {
  collectionsSort(_this__u8e3s4, comparator);
}
function collectionsSort(list, comparator) {
  if (list.m() <= 1)
    return Unit_instance;
  var array = copyToArray(list);
  sortArrayWith(array, comparator);
  var inductionVariable = 0;
  var last = array.length;
  if (inductionVariable < last)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      list.q1(i, array[i]);
    }
     while (inductionVariable < last);
}
function AbstractMutableCollection() {
  AbstractCollection.call(this);
}
protoOf(AbstractMutableCollection).r = function (elements) {
  this.s1();
  var modified = false;
  var _iterator__ex2g4s = elements.j();
  while (_iterator__ex2g4s.k()) {
    var element = _iterator__ex2g4s.l();
    if (this.i(element))
      modified = true;
  }
  return modified;
};
protoOf(AbstractMutableCollection).toJSON = function () {
  return this.toArray();
};
protoOf(AbstractMutableCollection).s1 = function () {
};
function IteratorImpl($outer) {
  this.v1_1 = $outer;
  this.t1_1 = 0;
  this.u1_1 = -1;
}
protoOf(IteratorImpl).k = function () {
  return this.t1_1 < this.v1_1.m();
};
protoOf(IteratorImpl).l = function () {
  if (!this.k())
    throw NoSuchElementException_init_$Create$();
  var tmp = this;
  var _unary__edvuaz = this.t1_1;
  this.t1_1 = _unary__edvuaz + 1 | 0;
  tmp.u1_1 = _unary__edvuaz;
  return this.v1_1.n(this.u1_1);
};
function ListIteratorImpl($outer, index) {
  this.z1_1 = $outer;
  IteratorImpl.call(this, $outer);
  Companion_instance_4.a2(index, this.z1_1.m());
  this.t1_1 = index;
}
function SubList(list, fromIndex, toIndex) {
  AbstractMutableList.call(this);
  this.c2_1 = list;
  this.d2_1 = fromIndex;
  this.e2_1 = 0;
  Companion_instance_4.p1(this.d2_1, toIndex, this.c2_1.m());
  this.e2_1 = toIndex - this.d2_1 | 0;
}
protoOf(SubList).f2 = function (index, element) {
  Companion_instance_4.a2(index, this.e2_1);
  this.c2_1.f2(this.d2_1 + index | 0, element);
  this.e2_1 = this.e2_1 + 1 | 0;
};
protoOf(SubList).n = function (index) {
  Companion_instance_4.h2(index, this.e2_1);
  return this.c2_1.n(this.d2_1 + index | 0);
};
protoOf(SubList).q1 = function (index, element) {
  Companion_instance_4.h2(index, this.e2_1);
  return this.c2_1.q1(this.d2_1 + index | 0, element);
};
protoOf(SubList).m = function () {
  return this.e2_1;
};
protoOf(SubList).s1 = function () {
  return this.c2_1.s1();
};
function AbstractMutableList() {
  AbstractMutableCollection.call(this);
  this.g2_1 = 0;
}
protoOf(AbstractMutableList).i = function (element) {
  this.s1();
  this.f2(this.m(), element);
  return true;
};
protoOf(AbstractMutableList).j = function () {
  return new IteratorImpl(this);
};
protoOf(AbstractMutableList).p = function (element) {
  return this.s(element) >= 0;
};
protoOf(AbstractMutableList).s = function (element) {
  var tmp$ret$0;
  $l$block: {
    // Inline function 'kotlin.collections.indexOfFirst' call
    var index = 0;
    var _iterator__ex2g4s = this.j();
    while (_iterator__ex2g4s.k()) {
      var item = _iterator__ex2g4s.l();
      if (equals(item, element)) {
        tmp$ret$0 = index;
        break $l$block;
      }
      index = index + 1 | 0;
    }
    tmp$ret$0 = -1;
  }
  return tmp$ret$0;
};
protoOf(AbstractMutableList).q = function (index) {
  return new ListIteratorImpl(this, index);
};
protoOf(AbstractMutableList).i2 = function (fromIndex, toIndex) {
  return new SubList(this, fromIndex, toIndex);
};
protoOf(AbstractMutableList).equals = function (other) {
  if (other === this)
    return true;
  if (!(!(other == null) ? isInterface(other, KtList) : false))
    return false;
  return Companion_instance_4.j2(this, other);
};
protoOf(AbstractMutableList).hashCode = function () {
  return Companion_instance_4.k2(this);
};
function AbstractMutableMap() {
  AbstractMap.call(this);
  this.n2_1 = null;
  this.o2_1 = null;
}
function AbstractMutableSet() {
  AbstractMutableCollection.call(this);
}
protoOf(AbstractMutableSet).equals = function (other) {
  if (other === this)
    return true;
  if (!(!(other == null) ? isInterface(other, KtSet) : false))
    return false;
  return Companion_instance_6.t2(this, other);
};
protoOf(AbstractMutableSet).hashCode = function () {
  return Companion_instance_6.u2(this);
};
function arrayOfUninitializedElements(capacity) {
  // Inline function 'kotlin.require' call
  if (!(capacity >= 0)) {
    var message = 'capacity must be non-negative.';
    throw IllegalArgumentException_init_$Create$_0(toString_1(message));
  }
  // Inline function 'kotlin.arrayOfNulls' call
  // Inline function 'kotlin.js.unsafeCast' call
  // Inline function 'kotlin.js.asDynamic' call
  return Array(capacity);
}
function resetRange(_this__u8e3s4, fromIndex, toIndex) {
  // Inline function 'kotlin.js.nativeFill' call
  // Inline function 'kotlin.js.asDynamic' call
  _this__u8e3s4.fill(null, fromIndex, toIndex);
}
function copyOfUninitializedElements(_this__u8e3s4, newSize) {
  // Inline function 'kotlin.js.unsafeCast' call
  // Inline function 'kotlin.js.asDynamic' call
  return copyOf_0(_this__u8e3s4, newSize);
}
function Companion_1() {
  Companion_instance_1 = this;
  var tmp = this;
  // Inline function 'kotlin.also' call
  var this_0 = ArrayList_init_$Create$_0(0);
  this_0.h_1 = true;
  tmp.v2_1 = this_0;
}
var Companion_instance_1;
function Companion_getInstance_1() {
  if (Companion_instance_1 == null)
    new Companion_1();
  return Companion_instance_1;
}
function ArrayList_init_$Init$($this) {
  // Inline function 'kotlin.emptyArray' call
  var tmp$ret$0 = [];
  ArrayList.call($this, tmp$ret$0);
  return $this;
}
function ArrayList_init_$Create$() {
  return ArrayList_init_$Init$(objectCreate(protoOf(ArrayList)));
}
function ArrayList_init_$Init$_0(initialCapacity, $this) {
  // Inline function 'kotlin.emptyArray' call
  var tmp$ret$0 = [];
  ArrayList.call($this, tmp$ret$0);
  // Inline function 'kotlin.require' call
  if (!(initialCapacity >= 0)) {
    var message = 'Negative initial capacity: ' + initialCapacity;
    throw IllegalArgumentException_init_$Create$_0(toString_1(message));
  }
  return $this;
}
function ArrayList_init_$Create$_0(initialCapacity) {
  return ArrayList_init_$Init$_0(initialCapacity, objectCreate(protoOf(ArrayList)));
}
function ArrayList_init_$Init$_1(elements, $this) {
  // Inline function 'kotlin.collections.toTypedArray' call
  var tmp$ret$0 = copyToArray(elements);
  ArrayList.call($this, tmp$ret$0);
  return $this;
}
function ArrayList_init_$Create$_1(elements) {
  return ArrayList_init_$Init$_1(elements, objectCreate(protoOf(ArrayList)));
}
function increaseLength($this, amount) {
  var previous = $this.m();
  // Inline function 'kotlin.js.asDynamic' call
  $this.g_1.length = $this.m() + amount | 0;
  return previous;
}
function rangeCheck($this, index) {
  // Inline function 'kotlin.apply' call
  Companion_instance_4.h2(index, $this.m());
  return index;
}
function insertionRangeCheck($this, index) {
  // Inline function 'kotlin.apply' call
  Companion_instance_4.a2(index, $this.m());
  return index;
}
function ArrayList(array) {
  Companion_getInstance_1();
  AbstractMutableList.call(this);
  this.g_1 = array;
  this.h_1 = false;
}
protoOf(ArrayList).m = function () {
  return this.g_1.length;
};
protoOf(ArrayList).n = function (index) {
  return this.g_1[rangeCheck(this, index)];
};
protoOf(ArrayList).q1 = function (index, element) {
  this.s1();
  rangeCheck(this, index);
  // Inline function 'kotlin.apply' call
  var this_0 = this.g_1[index];
  this.g_1[index] = element;
  return this_0;
};
protoOf(ArrayList).i = function (element) {
  this.s1();
  // Inline function 'kotlin.js.asDynamic' call
  this.g_1.push(element);
  this.g2_1 = this.g2_1 + 1 | 0;
  return true;
};
protoOf(ArrayList).f2 = function (index, element) {
  this.s1();
  // Inline function 'kotlin.js.asDynamic' call
  this.g_1.splice(insertionRangeCheck(this, index), 0, element);
  this.g2_1 = this.g2_1 + 1 | 0;
};
protoOf(ArrayList).r = function (elements) {
  this.s1();
  if (elements.o())
    return false;
  var offset = increaseLength(this, elements.m());
  // Inline function 'kotlin.collections.forEachIndexed' call
  var index = 0;
  var _iterator__ex2g4s = elements.j();
  while (_iterator__ex2g4s.k()) {
    var item = _iterator__ex2g4s.l();
    var _unary__edvuaz = index;
    index = _unary__edvuaz + 1 | 0;
    var index_0 = checkIndexOverflow(_unary__edvuaz);
    this.g_1[offset + index_0 | 0] = item;
  }
  this.g2_1 = this.g2_1 + 1 | 0;
  return true;
};
protoOf(ArrayList).w2 = function (index) {
  this.s1();
  rangeCheck(this, index);
  this.g2_1 = this.g2_1 + 1 | 0;
  var tmp;
  if (index === get_lastIndex_4(this)) {
    // Inline function 'kotlin.js.asDynamic' call
    tmp = this.g_1.pop();
  } else {
    // Inline function 'kotlin.js.asDynamic' call
    tmp = this.g_1.splice(index, 1)[0];
  }
  return tmp;
};
protoOf(ArrayList).x2 = function () {
  this.s1();
  var tmp = this;
  // Inline function 'kotlin.emptyArray' call
  tmp.g_1 = [];
  this.g2_1 = this.g2_1 + 1 | 0;
};
protoOf(ArrayList).s = function (element) {
  return indexOf(this.g_1, element);
};
protoOf(ArrayList).toString = function () {
  return arrayToString(this.g_1);
};
protoOf(ArrayList).y2 = function () {
  return [].slice.call(this.g_1);
};
protoOf(ArrayList).toArray = function () {
  return this.y2();
};
protoOf(ArrayList).s1 = function () {
  if (this.h_1)
    throw UnsupportedOperationException_init_$Create$();
};
var _stableSortingIsSupported;
function sortArray(array) {
  if (getStableSortingIsSupported()) {
    var comparison = sortArray$lambda;
    // Inline function 'kotlin.js.asDynamic' call
    array.sort(comparison);
  } else {
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'kotlin.js.asDynamic' call
    mergeSort(array, 0, get_lastIndex(array), naturalOrder());
  }
}
function sortArrayWith(array, comparator) {
  if (getStableSortingIsSupported()) {
    var comparison = sortArrayWith$lambda(comparator);
    // Inline function 'kotlin.js.asDynamic' call
    array.sort(comparison);
  } else {
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'kotlin.js.asDynamic' call
    mergeSort(array, 0, get_lastIndex(array), comparator);
  }
}
function getStableSortingIsSupported() {
  var tmp0_safe_receiver = _stableSortingIsSupported;
  if (tmp0_safe_receiver == null)
    null;
  else {
    // Inline function 'kotlin.let' call
    return tmp0_safe_receiver;
  }
  _stableSortingIsSupported = false;
  // Inline function 'kotlin.js.unsafeCast' call
  var array = [];
  var inductionVariable = 0;
  if (inductionVariable < 600)
    do {
      var index = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      // Inline function 'kotlin.js.asDynamic' call
      array.push(index);
    }
     while (inductionVariable < 600);
  var comparison = getStableSortingIsSupported$lambda;
  // Inline function 'kotlin.js.asDynamic' call
  array.sort(comparison);
  var inductionVariable_0 = 1;
  var last = array.length;
  if (inductionVariable_0 < last)
    do {
      var index_0 = inductionVariable_0;
      inductionVariable_0 = inductionVariable_0 + 1 | 0;
      var a = array[index_0 - 1 | 0];
      var b = array[index_0];
      if ((a & 3) === (b & 3) && a >= b)
        return false;
    }
     while (inductionVariable_0 < last);
  _stableSortingIsSupported = true;
  return true;
}
function mergeSort(array, start, endInclusive, comparator) {
  // Inline function 'kotlin.arrayOfNulls' call
  var size = array.length;
  // Inline function 'kotlin.js.unsafeCast' call
  // Inline function 'kotlin.js.asDynamic' call
  var buffer = Array(size);
  var result = mergeSort_0(array, buffer, start, endInclusive, comparator);
  if (!(result === array)) {
    var inductionVariable = start;
    if (inductionVariable <= endInclusive)
      do {
        var i = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        array[i] = result[i];
      }
       while (!(i === endInclusive));
  }
}
function mergeSort_0(array, buffer, start, end, comparator) {
  if (start === end) {
    return array;
  }
  var median = (start + end | 0) / 2 | 0;
  var left = mergeSort_0(array, buffer, start, median, comparator);
  var right = mergeSort_0(array, buffer, median + 1 | 0, end, comparator);
  var target = left === buffer ? array : buffer;
  var leftIndex = start;
  var rightIndex = median + 1 | 0;
  var inductionVariable = start;
  if (inductionVariable <= end)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      if (leftIndex <= median && rightIndex <= end) {
        var leftValue = left[leftIndex];
        var rightValue = right[rightIndex];
        if (comparator.compare(leftValue, rightValue) <= 0) {
          target[i] = leftValue;
          leftIndex = leftIndex + 1 | 0;
        } else {
          target[i] = rightValue;
          rightIndex = rightIndex + 1 | 0;
        }
      } else if (leftIndex <= median) {
        target[i] = left[leftIndex];
        leftIndex = leftIndex + 1 | 0;
      } else {
        target[i] = right[rightIndex];
        rightIndex = rightIndex + 1 | 0;
      }
    }
     while (!(i === end));
  return target;
}
function sortArray$lambda(a, b) {
  return compareTo(a, b);
}
function sortArrayWith$lambda($comparator) {
  return function (a, b) {
    return $comparator.compare(a, b);
  };
}
function getStableSortingIsSupported$lambda(a, b) {
  return (a & 3) - (b & 3) | 0;
}
function HashMap_init_$Init$(internalMap, $this) {
  AbstractMutableMap.call($this);
  HashMap.call($this);
  $this.d3_1 = internalMap;
  return $this;
}
function HashMap_init_$Init$_0($this) {
  HashMap_init_$Init$(InternalHashMap_init_$Create$(), $this);
  return $this;
}
function HashMap_init_$Create$() {
  return HashMap_init_$Init$_0(objectCreate(protoOf(HashMap)));
}
protoOf(HashMap).x2 = function () {
  this.d3_1.x2();
};
protoOf(HashMap).a1 = function (key) {
  return this.d3_1.f3(key);
};
protoOf(HashMap).c1 = function () {
  var tmp0_elvis_lhs = this.e3_1;
  var tmp;
  if (tmp0_elvis_lhs == null) {
    // Inline function 'kotlin.also' call
    var this_0 = new HashMapEntrySet(this.d3_1);
    this.e3_1 = this_0;
    tmp = this_0;
  } else {
    tmp = tmp0_elvis_lhs;
  }
  return tmp;
};
protoOf(HashMap).b1 = function (key) {
  return this.d3_1.b1(key);
};
protoOf(HashMap).p2 = function (key, value) {
  return this.d3_1.p2(key, value);
};
protoOf(HashMap).m = function () {
  return this.d3_1.m();
};
function HashMap() {
  this.e3_1 = null;
}
function HashMapEntrySet(backing) {
  HashMapEntrySetBase.call(this, backing);
}
protoOf(HashMapEntrySet).j = function () {
  return this.h3_1.i3();
};
function HashMapEntrySetBase(backing) {
  AbstractMutableSet.call(this);
  this.h3_1 = backing;
}
protoOf(HashMapEntrySetBase).m = function () {
  return this.h3_1.m();
};
protoOf(HashMapEntrySetBase).o = function () {
  return this.h3_1.m() === 0;
};
protoOf(HashMapEntrySetBase).j3 = function (element) {
  return this.h3_1.l3(element);
};
protoOf(HashMapEntrySetBase).p = function (element) {
  if (!(!(element == null) ? isInterface(element, Entry) : false))
    return false;
  return this.j3((!(element == null) ? isInterface(element, Entry) : false) ? element : THROW_CCE());
};
protoOf(HashMapEntrySetBase).k3 = function (element) {
  throw UnsupportedOperationException_init_$Create$();
};
protoOf(HashMapEntrySetBase).i = function (element) {
  return this.k3((!(element == null) ? isInterface(element, Entry) : false) ? element : THROW_CCE());
};
protoOf(HashMapEntrySetBase).r = function (elements) {
  throw UnsupportedOperationException_init_$Create$();
};
protoOf(HashMapEntrySetBase).x = function (elements) {
  return this.h3_1.m3(elements);
};
protoOf(HashMapEntrySetBase).s1 = function () {
  return this.h3_1.n3();
};
function HashSet_init_$Init$(map, $this) {
  AbstractMutableSet.call($this);
  HashSet.call($this);
  $this.o3_1 = map;
  return $this;
}
function HashSet_init_$Init$_0($this) {
  HashSet_init_$Init$(InternalHashMap_init_$Create$(), $this);
  return $this;
}
function HashSet_init_$Create$() {
  return HashSet_init_$Init$_0(objectCreate(protoOf(HashSet)));
}
function HashSet_init_$Init$_1(elements, $this) {
  HashSet_init_$Init$(InternalHashMap_init_$Create$_0(elements.m()), $this);
  var _iterator__ex2g4s = elements.j();
  while (_iterator__ex2g4s.k()) {
    var element = _iterator__ex2g4s.l();
    $this.o3_1.p2(element, true);
  }
  return $this;
}
function HashSet_init_$Init$_2(initialCapacity, loadFactor, $this) {
  HashSet_init_$Init$(InternalHashMap_init_$Create$_1(initialCapacity, loadFactor), $this);
  return $this;
}
function HashSet_init_$Init$_3(initialCapacity, $this) {
  HashSet_init_$Init$_2(initialCapacity, 1.0, $this);
  return $this;
}
function HashSet_init_$Create$_0(initialCapacity) {
  return HashSet_init_$Init$_3(initialCapacity, objectCreate(protoOf(HashSet)));
}
protoOf(HashSet).i = function (element) {
  return this.o3_1.p2(element, true) == null;
};
protoOf(HashSet).p = function (element) {
  return this.o3_1.f3(element);
};
protoOf(HashSet).o = function () {
  return this.o3_1.m() === 0;
};
protoOf(HashSet).j = function () {
  return this.o3_1.p3();
};
protoOf(HashSet).m = function () {
  return this.o3_1.m();
};
function HashSet() {
}
function computeHashSize($this, capacity) {
  return takeHighestOneBit(imul_0(coerceAtLeast(capacity, 1), 3));
}
function computeShift($this, hashSize) {
  // Inline function 'kotlin.countLeadingZeroBits' call
  return clz32(hashSize) + 1 | 0;
}
function checkForComodification($this) {
  if (!($this.a4_1.x3_1 === $this.c4_1))
    throw ConcurrentModificationException_init_$Create$_0('The backing map has been modified after this entry was obtained.');
}
function InternalHashMap_init_$Init$($this) {
  InternalHashMap_init_$Init$_0(8, $this);
  return $this;
}
function InternalHashMap_init_$Create$() {
  return InternalHashMap_init_$Init$(objectCreate(protoOf(InternalHashMap)));
}
function InternalHashMap_init_$Init$_0(initialCapacity, $this) {
  InternalHashMap.call($this, arrayOfUninitializedElements(initialCapacity), null, new Int32Array(initialCapacity), new Int32Array(computeHashSize(Companion_instance_2, initialCapacity)), 2, 0);
  return $this;
}
function InternalHashMap_init_$Create$_0(initialCapacity) {
  return InternalHashMap_init_$Init$_0(initialCapacity, objectCreate(protoOf(InternalHashMap)));
}
function InternalHashMap_init_$Init$_1(initialCapacity, loadFactor, $this) {
  InternalHashMap_init_$Init$_0(initialCapacity, $this);
  // Inline function 'kotlin.require' call
  if (!(loadFactor > 0)) {
    var message = 'Non-positive load factor: ' + loadFactor;
    throw IllegalArgumentException_init_$Create$_0(toString_1(message));
  }
  return $this;
}
function InternalHashMap_init_$Create$_1(initialCapacity, loadFactor) {
  return InternalHashMap_init_$Init$_1(initialCapacity, loadFactor, objectCreate(protoOf(InternalHashMap)));
}
function _get_capacity__a9k9f3($this) {
  return $this.q3_1.length;
}
function _get_hashSize__tftcho($this) {
  return $this.t3_1.length;
}
function registerModification($this) {
  $this.x3_1 = $this.x3_1 + 1 | 0;
}
function ensureExtraCapacity($this, n) {
  if (shouldCompact($this, n)) {
    compact($this, true);
  } else {
    ensureCapacity($this, $this.v3_1 + n | 0);
  }
}
function shouldCompact($this, extraCapacity) {
  var spareCapacity = _get_capacity__a9k9f3($this) - $this.v3_1 | 0;
  var gaps = $this.v3_1 - $this.m() | 0;
  return spareCapacity < extraCapacity && (gaps + spareCapacity | 0) >= extraCapacity && gaps >= (_get_capacity__a9k9f3($this) / 4 | 0);
}
function ensureCapacity($this, minCapacity) {
  if (minCapacity < 0)
    throw RuntimeException_init_$Create$_0('too many elements');
  if (minCapacity > _get_capacity__a9k9f3($this)) {
    var newSize = Companion_instance_4.d4(_get_capacity__a9k9f3($this), minCapacity);
    $this.q3_1 = copyOfUninitializedElements($this.q3_1, newSize);
    var tmp = $this;
    var tmp0_safe_receiver = $this.r3_1;
    tmp.r3_1 = tmp0_safe_receiver == null ? null : copyOfUninitializedElements(tmp0_safe_receiver, newSize);
    $this.s3_1 = copyOf($this.s3_1, newSize);
    var newHashSize = computeHashSize(Companion_instance_2, newSize);
    if (newHashSize > _get_hashSize__tftcho($this)) {
      rehash($this, newHashSize);
    }
  }
}
function allocateValuesArray($this) {
  var curValuesArray = $this.r3_1;
  if (!(curValuesArray == null))
    return curValuesArray;
  var newValuesArray = arrayOfUninitializedElements(_get_capacity__a9k9f3($this));
  $this.r3_1 = newValuesArray;
  return newValuesArray;
}
function hash($this, key) {
  return key == null ? 0 : imul_0(hashCode_0(key), -1640531527) >>> $this.w3_1 | 0;
}
function compact($this, updateHashArray) {
  var i = 0;
  var j = 0;
  var valuesArray = $this.r3_1;
  while (i < $this.v3_1) {
    var hash = $this.s3_1[i];
    if (hash >= 0) {
      $this.q3_1[j] = $this.q3_1[i];
      if (!(valuesArray == null)) {
        valuesArray[j] = valuesArray[i];
      }
      if (updateHashArray) {
        $this.s3_1[j] = hash;
        $this.t3_1[hash] = j + 1 | 0;
      }
      j = j + 1 | 0;
    }
    i = i + 1 | 0;
  }
  resetRange($this.q3_1, j, $this.v3_1);
  if (valuesArray == null)
    null;
  else {
    resetRange(valuesArray, j, $this.v3_1);
  }
  $this.v3_1 = j;
}
function rehash($this, newHashSize) {
  registerModification($this);
  if ($this.v3_1 > $this.y3_1) {
    compact($this, false);
  }
  $this.t3_1 = new Int32Array(newHashSize);
  $this.w3_1 = computeShift(Companion_instance_2, newHashSize);
  var i = 0;
  while (i < $this.v3_1) {
    var _unary__edvuaz = i;
    i = _unary__edvuaz + 1 | 0;
    if (!putRehash($this, _unary__edvuaz)) {
      throw IllegalStateException_init_$Create$_0('This cannot happen with fixed magic multiplier and grow-only hash array. Have object hashCodes changed?');
    }
  }
}
function putRehash($this, i) {
  var hash_0 = hash($this, $this.q3_1[i]);
  var probesLeft = $this.u3_1;
  while (true) {
    var index = $this.t3_1[hash_0];
    if (index === 0) {
      $this.t3_1[hash_0] = i + 1 | 0;
      $this.s3_1[i] = hash_0;
      return true;
    }
    probesLeft = probesLeft - 1 | 0;
    if (probesLeft < 0)
      return false;
    var _unary__edvuaz = hash_0;
    hash_0 = _unary__edvuaz - 1 | 0;
    if (_unary__edvuaz === 0)
      hash_0 = _get_hashSize__tftcho($this) - 1 | 0;
  }
}
function findKey($this, key) {
  var hash_0 = hash($this, key);
  var probesLeft = $this.u3_1;
  while (true) {
    var index = $this.t3_1[hash_0];
    if (index === 0)
      return -1;
    if (equals($this.q3_1[index - 1 | 0], key))
      return index - 1 | 0;
    probesLeft = probesLeft - 1 | 0;
    if (probesLeft < 0)
      return -1;
    var _unary__edvuaz = hash_0;
    hash_0 = _unary__edvuaz - 1 | 0;
    if (_unary__edvuaz === 0)
      hash_0 = _get_hashSize__tftcho($this) - 1 | 0;
  }
}
function addKey($this, key) {
  $this.n3();
  retry: while (true) {
    var hash_0 = hash($this, key);
    var tentativeMaxProbeDistance = coerceAtMost(imul_0($this.u3_1, 2), _get_hashSize__tftcho($this) / 2 | 0);
    var probeDistance = 0;
    while (true) {
      var index = $this.t3_1[hash_0];
      if (index === 0) {
        if ($this.v3_1 >= _get_capacity__a9k9f3($this)) {
          ensureExtraCapacity($this, 1);
          continue retry;
        }
        var _unary__edvuaz = $this.v3_1;
        $this.v3_1 = _unary__edvuaz + 1 | 0;
        var putIndex = _unary__edvuaz;
        $this.q3_1[putIndex] = key;
        $this.s3_1[putIndex] = hash_0;
        $this.t3_1[hash_0] = putIndex + 1 | 0;
        $this.y3_1 = $this.y3_1 + 1 | 0;
        registerModification($this);
        if (probeDistance > $this.u3_1)
          $this.u3_1 = probeDistance;
        return putIndex;
      }
      if (equals($this.q3_1[index - 1 | 0], key)) {
        return -index | 0;
      }
      probeDistance = probeDistance + 1 | 0;
      if (probeDistance > tentativeMaxProbeDistance) {
        rehash($this, imul_0(_get_hashSize__tftcho($this), 2));
        continue retry;
      }
      var _unary__edvuaz_0 = hash_0;
      hash_0 = _unary__edvuaz_0 - 1 | 0;
      if (_unary__edvuaz_0 === 0)
        hash_0 = _get_hashSize__tftcho($this) - 1 | 0;
    }
  }
}
function contentEquals($this, other) {
  return $this.y3_1 === other.m() && $this.m3(other.c1());
}
function Companion_2() {
  this.e4_1 = -1640531527;
  this.f4_1 = 8;
  this.g4_1 = 2;
  this.h4_1 = -1;
}
var Companion_instance_2;
function Companion_getInstance_2() {
  return Companion_instance_2;
}
function Itr(map) {
  this.i4_1 = map;
  this.j4_1 = 0;
  this.k4_1 = -1;
  this.l4_1 = this.i4_1.x3_1;
  this.m4();
}
protoOf(Itr).m4 = function () {
  while (this.j4_1 < this.i4_1.v3_1 && this.i4_1.s3_1[this.j4_1] < 0) {
    this.j4_1 = this.j4_1 + 1 | 0;
  }
};
protoOf(Itr).k = function () {
  return this.j4_1 < this.i4_1.v3_1;
};
protoOf(Itr).n4 = function () {
  if (!(this.i4_1.x3_1 === this.l4_1))
    throw ConcurrentModificationException_init_$Create$();
};
function KeysItr(map) {
  Itr.call(this, map);
}
protoOf(KeysItr).l = function () {
  this.n4();
  if (this.j4_1 >= this.i4_1.v3_1)
    throw NoSuchElementException_init_$Create$();
  var tmp = this;
  var _unary__edvuaz = this.j4_1;
  this.j4_1 = _unary__edvuaz + 1 | 0;
  tmp.k4_1 = _unary__edvuaz;
  var result = this.i4_1.q3_1[this.k4_1];
  this.m4();
  return result;
};
function EntriesItr(map) {
  Itr.call(this, map);
}
protoOf(EntriesItr).l = function () {
  this.n4();
  if (this.j4_1 >= this.i4_1.v3_1)
    throw NoSuchElementException_init_$Create$();
  var tmp = this;
  var _unary__edvuaz = this.j4_1;
  this.j4_1 = _unary__edvuaz + 1 | 0;
  tmp.k4_1 = _unary__edvuaz;
  var result = new EntryRef(this.i4_1, this.k4_1);
  this.m4();
  return result;
};
protoOf(EntriesItr).w4 = function () {
  if (this.j4_1 >= this.i4_1.v3_1)
    throw NoSuchElementException_init_$Create$();
  var tmp = this;
  var _unary__edvuaz = this.j4_1;
  this.j4_1 = _unary__edvuaz + 1 | 0;
  tmp.k4_1 = _unary__edvuaz;
  // Inline function 'kotlin.hashCode' call
  var tmp0_safe_receiver = this.i4_1.q3_1[this.k4_1];
  var tmp1_elvis_lhs = tmp0_safe_receiver == null ? null : hashCode_0(tmp0_safe_receiver);
  var tmp_0 = tmp1_elvis_lhs == null ? 0 : tmp1_elvis_lhs;
  // Inline function 'kotlin.hashCode' call
  var tmp0_safe_receiver_0 = ensureNotNull(this.i4_1.r3_1)[this.k4_1];
  var tmp1_elvis_lhs_0 = tmp0_safe_receiver_0 == null ? null : hashCode_0(tmp0_safe_receiver_0);
  var result = tmp_0 ^ (tmp1_elvis_lhs_0 == null ? 0 : tmp1_elvis_lhs_0);
  this.m4();
  return result;
};
protoOf(EntriesItr).x4 = function (sb) {
  if (this.j4_1 >= this.i4_1.v3_1)
    throw NoSuchElementException_init_$Create$();
  var tmp = this;
  var _unary__edvuaz = this.j4_1;
  this.j4_1 = _unary__edvuaz + 1 | 0;
  tmp.k4_1 = _unary__edvuaz;
  var key = this.i4_1.q3_1[this.k4_1];
  if (equals(key, this.i4_1))
    sb.a5('(this Map)');
  else
    sb.z4(key);
  sb.b5(_Char___init__impl__6a9atx(61));
  var value = ensureNotNull(this.i4_1.r3_1)[this.k4_1];
  if (equals(value, this.i4_1))
    sb.a5('(this Map)');
  else
    sb.z4(value);
  this.m4();
};
function EntryRef(map, index) {
  this.a4_1 = map;
  this.b4_1 = index;
  this.c4_1 = this.a4_1.x3_1;
}
protoOf(EntryRef).y = function () {
  checkForComodification(this);
  return this.a4_1.q3_1[this.b4_1];
};
protoOf(EntryRef).z = function () {
  checkForComodification(this);
  return ensureNotNull(this.a4_1.r3_1)[this.b4_1];
};
protoOf(EntryRef).equals = function (other) {
  var tmp;
  var tmp_0;
  if (!(other == null) ? isInterface(other, Entry) : false) {
    tmp_0 = equals(other.y(), this.y());
  } else {
    tmp_0 = false;
  }
  if (tmp_0) {
    tmp = equals(other.z(), this.z());
  } else {
    tmp = false;
  }
  return tmp;
};
protoOf(EntryRef).hashCode = function () {
  // Inline function 'kotlin.hashCode' call
  var tmp0_safe_receiver = this.y();
  var tmp1_elvis_lhs = tmp0_safe_receiver == null ? null : hashCode_0(tmp0_safe_receiver);
  var tmp = tmp1_elvis_lhs == null ? 0 : tmp1_elvis_lhs;
  // Inline function 'kotlin.hashCode' call
  var tmp0_safe_receiver_0 = this.z();
  var tmp1_elvis_lhs_0 = tmp0_safe_receiver_0 == null ? null : hashCode_0(tmp0_safe_receiver_0);
  return tmp ^ (tmp1_elvis_lhs_0 == null ? 0 : tmp1_elvis_lhs_0);
};
protoOf(EntryRef).toString = function () {
  return toString_0(this.y()) + '=' + toString_0(this.z());
};
function InternalHashMap(keysArray, valuesArray, presenceArray, hashArray, maxProbeDistance, length) {
  this.q3_1 = keysArray;
  this.r3_1 = valuesArray;
  this.s3_1 = presenceArray;
  this.t3_1 = hashArray;
  this.u3_1 = maxProbeDistance;
  this.v3_1 = length;
  this.w3_1 = computeShift(Companion_instance_2, _get_hashSize__tftcho(this));
  this.x3_1 = 0;
  this.y3_1 = 0;
  this.z3_1 = false;
}
protoOf(InternalHashMap).m = function () {
  return this.y3_1;
};
protoOf(InternalHashMap).b1 = function (key) {
  var index = findKey(this, key);
  if (index < 0)
    return null;
  return ensureNotNull(this.r3_1)[index];
};
protoOf(InternalHashMap).f3 = function (key) {
  return findKey(this, key) >= 0;
};
protoOf(InternalHashMap).p2 = function (key, value) {
  var index = addKey(this, key);
  var valuesArray = allocateValuesArray(this);
  if (index < 0) {
    var oldValue = valuesArray[(-index | 0) - 1 | 0];
    valuesArray[(-index | 0) - 1 | 0] = value;
    return oldValue;
  } else {
    valuesArray[index] = value;
    return null;
  }
};
protoOf(InternalHashMap).x2 = function () {
  this.n3();
  var inductionVariable = 0;
  var last = this.v3_1 - 1 | 0;
  if (inductionVariable <= last)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var hash = this.s3_1[i];
      if (hash >= 0) {
        this.t3_1[hash] = 0;
        this.s3_1[i] = -1;
      }
    }
     while (!(i === last));
  resetRange(this.q3_1, 0, this.v3_1);
  var tmp0_safe_receiver = this.r3_1;
  if (tmp0_safe_receiver == null)
    null;
  else {
    resetRange(tmp0_safe_receiver, 0, this.v3_1);
  }
  this.y3_1 = 0;
  this.v3_1 = 0;
  registerModification(this);
};
protoOf(InternalHashMap).equals = function (other) {
  var tmp;
  if (other === this) {
    tmp = true;
  } else {
    var tmp_0;
    if (!(other == null) ? isInterface(other, KtMap) : false) {
      tmp_0 = contentEquals(this, other);
    } else {
      tmp_0 = false;
    }
    tmp = tmp_0;
  }
  return tmp;
};
protoOf(InternalHashMap).hashCode = function () {
  var result = 0;
  var it = this.i3();
  while (it.k()) {
    result = result + it.w4() | 0;
  }
  return result;
};
protoOf(InternalHashMap).toString = function () {
  var sb = StringBuilder_init_$Create$(2 + imul_0(this.y3_1, 3) | 0);
  sb.a5('{');
  var i = 0;
  var it = this.i3();
  while (it.k()) {
    if (i > 0) {
      sb.a5(', ');
    }
    it.x4(sb);
    i = i + 1 | 0;
  }
  sb.a5('}');
  return sb.toString();
};
protoOf(InternalHashMap).n3 = function () {
  if (this.z3_1)
    throw UnsupportedOperationException_init_$Create$();
};
protoOf(InternalHashMap).l3 = function (entry) {
  var index = findKey(this, entry.y());
  if (index < 0)
    return false;
  return equals(ensureNotNull(this.r3_1)[index], entry.z());
};
protoOf(InternalHashMap).c5 = function (entry) {
  return this.l3(isInterface(entry, Entry) ? entry : THROW_CCE());
};
protoOf(InternalHashMap).p3 = function () {
  return new KeysItr(this);
};
protoOf(InternalHashMap).i3 = function () {
  return new EntriesItr(this);
};
function InternalMap() {
}
function LinkedHashSet_init_$Init$($this) {
  HashSet_init_$Init$_0($this);
  LinkedHashSet.call($this);
  return $this;
}
function LinkedHashSet_init_$Create$() {
  return LinkedHashSet_init_$Init$(objectCreate(protoOf(LinkedHashSet)));
}
function LinkedHashSet_init_$Init$_0(elements, $this) {
  HashSet_init_$Init$_1(elements, $this);
  LinkedHashSet.call($this);
  return $this;
}
function LinkedHashSet_init_$Create$_0(elements) {
  return LinkedHashSet_init_$Init$_0(elements, objectCreate(protoOf(LinkedHashSet)));
}
function LinkedHashSet_init_$Init$_1(initialCapacity, loadFactor, $this) {
  HashSet_init_$Init$_2(initialCapacity, loadFactor, $this);
  LinkedHashSet.call($this);
  return $this;
}
function LinkedHashSet_init_$Init$_2(initialCapacity, $this) {
  LinkedHashSet_init_$Init$_1(initialCapacity, 1.0, $this);
  return $this;
}
function LinkedHashSet_init_$Create$_1(initialCapacity) {
  return LinkedHashSet_init_$Init$_2(initialCapacity, objectCreate(protoOf(LinkedHashSet)));
}
protoOf(LinkedHashSet).s1 = function () {
  return this.o3_1.n3();
};
function LinkedHashSet() {
}
function RandomAccess() {
}
function UnsupportedOperationException_init_$Init$($this) {
  RuntimeException_init_$Init$($this);
  UnsupportedOperationException.call($this);
  return $this;
}
function UnsupportedOperationException_init_$Create$() {
  var tmp = UnsupportedOperationException_init_$Init$(objectCreate(protoOf(UnsupportedOperationException)));
  captureStack(tmp, UnsupportedOperationException_init_$Create$);
  return tmp;
}
function UnsupportedOperationException_init_$Init$_0(message, $this) {
  RuntimeException_init_$Init$_0(message, $this);
  UnsupportedOperationException.call($this);
  return $this;
}
function UnsupportedOperationException_init_$Create$_0(message) {
  var tmp = UnsupportedOperationException_init_$Init$_0(message, objectCreate(protoOf(UnsupportedOperationException)));
  captureStack(tmp, UnsupportedOperationException_init_$Create$_0);
  return tmp;
}
function UnsupportedOperationException() {
  captureStack(this, UnsupportedOperationException);
}
function IllegalArgumentException_init_$Init$($this) {
  RuntimeException_init_$Init$($this);
  IllegalArgumentException.call($this);
  return $this;
}
function IllegalArgumentException_init_$Create$() {
  var tmp = IllegalArgumentException_init_$Init$(objectCreate(protoOf(IllegalArgumentException)));
  captureStack(tmp, IllegalArgumentException_init_$Create$);
  return tmp;
}
function IllegalArgumentException_init_$Init$_0(message, $this) {
  RuntimeException_init_$Init$_0(message, $this);
  IllegalArgumentException.call($this);
  return $this;
}
function IllegalArgumentException_init_$Create$_0(message) {
  var tmp = IllegalArgumentException_init_$Init$_0(message, objectCreate(protoOf(IllegalArgumentException)));
  captureStack(tmp, IllegalArgumentException_init_$Create$_0);
  return tmp;
}
function IllegalArgumentException() {
  captureStack(this, IllegalArgumentException);
}
function RuntimeException_init_$Init$($this) {
  Exception_init_$Init$($this);
  RuntimeException.call($this);
  return $this;
}
function RuntimeException_init_$Create$() {
  var tmp = RuntimeException_init_$Init$(objectCreate(protoOf(RuntimeException)));
  captureStack(tmp, RuntimeException_init_$Create$);
  return tmp;
}
function RuntimeException_init_$Init$_0(message, $this) {
  Exception_init_$Init$_0(message, $this);
  RuntimeException.call($this);
  return $this;
}
function RuntimeException_init_$Create$_0(message) {
  var tmp = RuntimeException_init_$Init$_0(message, objectCreate(protoOf(RuntimeException)));
  captureStack(tmp, RuntimeException_init_$Create$_0);
  return tmp;
}
function RuntimeException() {
  captureStack(this, RuntimeException);
}
function Exception_init_$Init$($this) {
  extendThrowable($this);
  Exception.call($this);
  return $this;
}
function Exception_init_$Create$() {
  var tmp = Exception_init_$Init$(objectCreate(protoOf(Exception)));
  captureStack(tmp, Exception_init_$Create$);
  return tmp;
}
function Exception_init_$Init$_0(message, $this) {
  extendThrowable($this, message);
  Exception.call($this);
  return $this;
}
function Exception_init_$Create$_0(message) {
  var tmp = Exception_init_$Init$_0(message, objectCreate(protoOf(Exception)));
  captureStack(tmp, Exception_init_$Create$_0);
  return tmp;
}
function Exception() {
  captureStack(this, Exception);
}
function NoSuchElementException_init_$Init$($this) {
  RuntimeException_init_$Init$($this);
  NoSuchElementException.call($this);
  return $this;
}
function NoSuchElementException_init_$Create$() {
  var tmp = NoSuchElementException_init_$Init$(objectCreate(protoOf(NoSuchElementException)));
  captureStack(tmp, NoSuchElementException_init_$Create$);
  return tmp;
}
function NoSuchElementException_init_$Init$_0(message, $this) {
  RuntimeException_init_$Init$_0(message, $this);
  NoSuchElementException.call($this);
  return $this;
}
function NoSuchElementException_init_$Create$_0(message) {
  var tmp = NoSuchElementException_init_$Init$_0(message, objectCreate(protoOf(NoSuchElementException)));
  captureStack(tmp, NoSuchElementException_init_$Create$_0);
  return tmp;
}
function NoSuchElementException() {
  captureStack(this, NoSuchElementException);
}
function IndexOutOfBoundsException_init_$Init$($this) {
  RuntimeException_init_$Init$($this);
  IndexOutOfBoundsException.call($this);
  return $this;
}
function IndexOutOfBoundsException_init_$Create$() {
  var tmp = IndexOutOfBoundsException_init_$Init$(objectCreate(protoOf(IndexOutOfBoundsException)));
  captureStack(tmp, IndexOutOfBoundsException_init_$Create$);
  return tmp;
}
function IndexOutOfBoundsException_init_$Init$_0(message, $this) {
  RuntimeException_init_$Init$_0(message, $this);
  IndexOutOfBoundsException.call($this);
  return $this;
}
function IndexOutOfBoundsException_init_$Create$_0(message) {
  var tmp = IndexOutOfBoundsException_init_$Init$_0(message, objectCreate(protoOf(IndexOutOfBoundsException)));
  captureStack(tmp, IndexOutOfBoundsException_init_$Create$_0);
  return tmp;
}
function IndexOutOfBoundsException() {
  captureStack(this, IndexOutOfBoundsException);
}
function IllegalStateException_init_$Init$($this) {
  RuntimeException_init_$Init$($this);
  IllegalStateException.call($this);
  return $this;
}
function IllegalStateException_init_$Create$() {
  var tmp = IllegalStateException_init_$Init$(objectCreate(protoOf(IllegalStateException)));
  captureStack(tmp, IllegalStateException_init_$Create$);
  return tmp;
}
function IllegalStateException_init_$Init$_0(message, $this) {
  RuntimeException_init_$Init$_0(message, $this);
  IllegalStateException.call($this);
  return $this;
}
function IllegalStateException_init_$Create$_0(message) {
  var tmp = IllegalStateException_init_$Init$_0(message, objectCreate(protoOf(IllegalStateException)));
  captureStack(tmp, IllegalStateException_init_$Create$_0);
  return tmp;
}
function IllegalStateException() {
  captureStack(this, IllegalStateException);
}
function ConcurrentModificationException_init_$Init$($this) {
  RuntimeException_init_$Init$($this);
  ConcurrentModificationException.call($this);
  return $this;
}
function ConcurrentModificationException_init_$Create$() {
  var tmp = ConcurrentModificationException_init_$Init$(objectCreate(protoOf(ConcurrentModificationException)));
  captureStack(tmp, ConcurrentModificationException_init_$Create$);
  return tmp;
}
function ConcurrentModificationException_init_$Init$_0(message, $this) {
  RuntimeException_init_$Init$_0(message, $this);
  ConcurrentModificationException.call($this);
  return $this;
}
function ConcurrentModificationException_init_$Create$_0(message) {
  var tmp = ConcurrentModificationException_init_$Init$_0(message, objectCreate(protoOf(ConcurrentModificationException)));
  captureStack(tmp, ConcurrentModificationException_init_$Create$_0);
  return tmp;
}
function ConcurrentModificationException() {
  captureStack(this, ConcurrentModificationException);
}
function ArithmeticException_init_$Init$($this) {
  RuntimeException_init_$Init$($this);
  ArithmeticException.call($this);
  return $this;
}
function ArithmeticException_init_$Create$() {
  var tmp = ArithmeticException_init_$Init$(objectCreate(protoOf(ArithmeticException)));
  captureStack(tmp, ArithmeticException_init_$Create$);
  return tmp;
}
function ArithmeticException_init_$Init$_0(message, $this) {
  RuntimeException_init_$Init$_0(message, $this);
  ArithmeticException.call($this);
  return $this;
}
function ArithmeticException_init_$Create$_0(message) {
  var tmp = ArithmeticException_init_$Init$_0(message, objectCreate(protoOf(ArithmeticException)));
  captureStack(tmp, ArithmeticException_init_$Create$_0);
  return tmp;
}
function ArithmeticException() {
  captureStack(this, ArithmeticException);
}
function NumberFormatException_init_$Init$($this) {
  IllegalArgumentException_init_$Init$($this);
  NumberFormatException.call($this);
  return $this;
}
function NumberFormatException_init_$Create$() {
  var tmp = NumberFormatException_init_$Init$(objectCreate(protoOf(NumberFormatException)));
  captureStack(tmp, NumberFormatException_init_$Create$);
  return tmp;
}
function NumberFormatException_init_$Init$_0(message, $this) {
  IllegalArgumentException_init_$Init$_0(message, $this);
  NumberFormatException.call($this);
  return $this;
}
function NumberFormatException_init_$Create$_0(message) {
  var tmp = NumberFormatException_init_$Init$_0(message, objectCreate(protoOf(NumberFormatException)));
  captureStack(tmp, NumberFormatException_init_$Create$_0);
  return tmp;
}
function NumberFormatException() {
  captureStack(this, NumberFormatException);
}
function NoWhenBranchMatchedException_init_$Init$($this) {
  RuntimeException_init_$Init$($this);
  NoWhenBranchMatchedException.call($this);
  return $this;
}
function NoWhenBranchMatchedException_init_$Create$() {
  var tmp = NoWhenBranchMatchedException_init_$Init$(objectCreate(protoOf(NoWhenBranchMatchedException)));
  captureStack(tmp, NoWhenBranchMatchedException_init_$Create$);
  return tmp;
}
function NoWhenBranchMatchedException() {
  captureStack(this, NoWhenBranchMatchedException);
}
function NullPointerException_init_$Init$($this) {
  RuntimeException_init_$Init$($this);
  NullPointerException.call($this);
  return $this;
}
function NullPointerException_init_$Create$() {
  var tmp = NullPointerException_init_$Init$(objectCreate(protoOf(NullPointerException)));
  captureStack(tmp, NullPointerException_init_$Create$);
  return tmp;
}
function NullPointerException() {
  captureStack(this, NullPointerException);
}
function ClassCastException_init_$Init$($this) {
  RuntimeException_init_$Init$($this);
  ClassCastException.call($this);
  return $this;
}
function ClassCastException_init_$Create$() {
  var tmp = ClassCastException_init_$Init$(objectCreate(protoOf(ClassCastException)));
  captureStack(tmp, ClassCastException_init_$Create$);
  return tmp;
}
function ClassCastException() {
  captureStack(this, ClassCastException);
}
function fillFrom(src, dst) {
  var srcLen = src.length;
  var dstLen = dst.length;
  var index = 0;
  // Inline function 'kotlin.js.unsafeCast' call
  var arr = dst;
  while (index < srcLen && index < dstLen) {
    var tmp = index;
    var _unary__edvuaz = index;
    index = _unary__edvuaz + 1 | 0;
    arr[tmp] = src[_unary__edvuaz];
  }
  return dst;
}
function arrayCopyResize(source, newSize, defaultValue) {
  // Inline function 'kotlin.js.unsafeCast' call
  var result = source.slice(0, newSize);
  // Inline function 'kotlin.copyArrayType' call
  if (source.$type$ !== undefined) {
    result.$type$ = source.$type$;
  }
  var index = source.length;
  if (newSize > index) {
    // Inline function 'kotlin.js.asDynamic' call
    result.length = newSize;
    while (index < newSize) {
      var _unary__edvuaz = index;
      index = _unary__edvuaz + 1 | 0;
      result[_unary__edvuaz] = defaultValue;
    }
  }
  return result;
}
function abs_0(n) {
  return compare(n, new Long(0, 0)) < 0 ? negate(n) : n;
}
function abs_1(n) {
  return n < 0 ? -n | 0 : n;
}
function roundToLong(_this__u8e3s4) {
  var tmp;
  if (isNaN_0(_this__u8e3s4)) {
    throw IllegalArgumentException_init_$Create$_0('Cannot round NaN value.');
  } else if (_this__u8e3s4 > toNumber(new Long(-1, 2147483647))) {
    tmp = new Long(-1, 2147483647);
  } else if (_this__u8e3s4 < toNumber(new Long(0, -2147483648))) {
    tmp = new Long(0, -2147483648);
  } else {
    tmp = numberToLong(Math.round(_this__u8e3s4));
  }
  return tmp;
}
function roundToInt(_this__u8e3s4) {
  var tmp;
  if (isNaN_0(_this__u8e3s4)) {
    throw IllegalArgumentException_init_$Create$_0('Cannot round NaN value.');
  } else if (_this__u8e3s4 > 2147483647) {
    tmp = 2147483647;
  } else if (_this__u8e3s4 < -2147483648) {
    tmp = -2147483648;
  } else {
    tmp = numberToInt(Math.round(_this__u8e3s4));
  }
  return tmp;
}
function round(x) {
  if (!(x % 0.5 === 0.0)) {
    return Math.round(x);
  }
  // Inline function 'kotlin.math.floor' call
  var floor = Math.floor(x);
  var tmp;
  if (floor % 2 === 0.0) {
    tmp = floor;
  } else {
    // Inline function 'kotlin.math.ceil' call
    tmp = Math.ceil(x);
  }
  return tmp;
}
function get_INV_2_26() {
  _init_properties_PlatformRandom_kt__6kjv62();
  return INV_2_26;
}
var INV_2_26;
function get_INV_2_53() {
  _init_properties_PlatformRandom_kt__6kjv62();
  return INV_2_53;
}
var INV_2_53;
function doubleFromParts(hi26, low27) {
  _init_properties_PlatformRandom_kt__6kjv62();
  return hi26 * get_INV_2_26() + low27 * get_INV_2_53();
}
function defaultPlatformRandom() {
  _init_properties_PlatformRandom_kt__6kjv62();
  // Inline function 'kotlin.js.unsafeCast' call
  var tmp$ret$0 = Math.random() * Math.pow(2, 32) | 0;
  return Random_0(tmp$ret$0);
}
var properties_initialized_PlatformRandom_kt_uibhw8;
function _init_properties_PlatformRandom_kt__6kjv62() {
  if (!properties_initialized_PlatformRandom_kt_uibhw8) {
    properties_initialized_PlatformRandom_kt_uibhw8 = true;
    // Inline function 'kotlin.math.pow' call
    INV_2_26 = Math.pow(2.0, -26);
    // Inline function 'kotlin.math.pow' call
    INV_2_53 = Math.pow(2.0, -53);
  }
}
function PrimitiveKClassImpl(jClass, simpleName, isInstanceFunction) {
  KClassImpl.call(this);
  this.g5_1 = jClass;
  this.h5_1 = simpleName;
  this.i5_1 = isInstanceFunction;
}
protoOf(PrimitiveKClassImpl).j5 = function () {
  return this.g5_1;
};
protoOf(PrimitiveKClassImpl).k5 = function () {
  return this.h5_1;
};
function KClassImpl() {
}
protoOf(KClassImpl).equals = function (other) {
  var tmp;
  if (other instanceof NothingKClassImpl) {
    tmp = false;
  } else {
    if (other instanceof KClassImpl) {
      tmp = (equals(this.j5(), other.j5()) && this.k5() == other.k5());
    } else {
      tmp = false;
    }
  }
  return tmp;
};
protoOf(KClassImpl).hashCode = function () {
  var tmp0_safe_receiver = this.k5();
  var tmp1_elvis_lhs = tmp0_safe_receiver == null ? null : getStringHashCode(tmp0_safe_receiver);
  return tmp1_elvis_lhs == null ? 0 : tmp1_elvis_lhs;
};
protoOf(KClassImpl).toString = function () {
  return 'class ' + this.k5();
};
function NothingKClassImpl() {
}
function StringBuilder_init_$Init$(capacity, $this) {
  StringBuilder_init_$Init$_0($this);
  return $this;
}
function StringBuilder_init_$Create$(capacity) {
  return StringBuilder_init_$Init$(capacity, objectCreate(protoOf(StringBuilder)));
}
function StringBuilder_init_$Init$_0($this) {
  StringBuilder.call($this, '');
  return $this;
}
function StringBuilder_init_$Create$_0() {
  return StringBuilder_init_$Init$_0(objectCreate(protoOf(StringBuilder)));
}
function StringBuilder(content) {
  this.y4_1 = content;
}
protoOf(StringBuilder).a = function () {
  // Inline function 'kotlin.js.asDynamic' call
  return this.y4_1.length;
};
protoOf(StringBuilder).b = function (index) {
  // Inline function 'kotlin.text.getOrElse' call
  var this_0 = this.y4_1;
  var tmp;
  if (0 <= index ? index <= (charSequenceLength(this_0) - 1 | 0) : false) {
    tmp = charSequenceGet(this_0, index);
  } else {
    throw IndexOutOfBoundsException_init_$Create$_0('index: ' + index + ', length: ' + this.a() + '}');
  }
  return tmp;
};
protoOf(StringBuilder).c = function (startIndex, endIndex) {
  return substring(this.y4_1, startIndex, endIndex);
};
protoOf(StringBuilder).b5 = function (value) {
  this.y4_1 = this.y4_1 + toString(value);
  return this;
};
protoOf(StringBuilder).e = function (value) {
  this.y4_1 = this.y4_1 + toString_0(value);
  return this;
};
protoOf(StringBuilder).l5 = function (value, startIndex, endIndex) {
  return this.m5(value == null ? 'null' : value, startIndex, endIndex);
};
protoOf(StringBuilder).z4 = function (value) {
  this.y4_1 = this.y4_1 + toString_0(value);
  return this;
};
protoOf(StringBuilder).n5 = function (value) {
  return this.a5(value.toString());
};
protoOf(StringBuilder).o5 = function (value) {
  return this.a5(value.toString());
};
protoOf(StringBuilder).a5 = function (value) {
  var tmp = this;
  var tmp_0 = this.y4_1;
  tmp.y4_1 = tmp_0 + (value == null ? 'null' : value);
  return this;
};
protoOf(StringBuilder).toString = function () {
  return this.y4_1;
};
protoOf(StringBuilder).m5 = function (value, startIndex, endIndex) {
  var stringCsq = toString_1(value);
  Companion_instance_4.p5(startIndex, endIndex, stringCsq.length);
  this.y4_1 = this.y4_1 + substring(stringCsq, startIndex, endIndex);
  return this;
};
function uppercaseChar(_this__u8e3s4) {
  // Inline function 'kotlin.text.uppercase' call
  // Inline function 'kotlin.js.asDynamic' call
  // Inline function 'kotlin.js.unsafeCast' call
  var uppercase = toString(_this__u8e3s4).toUpperCase();
  return uppercase.length > 1 ? _this__u8e3s4 : charCodeAt(uppercase, 0);
}
function isWhitespace(_this__u8e3s4) {
  return isWhitespaceImpl(_this__u8e3s4);
}
function checkRadix(radix) {
  if (!(2 <= radix ? radix <= 36 : false)) {
    throw IllegalArgumentException_init_$Create$_0('radix ' + radix + ' was not in valid range 2..36');
  }
  return radix;
}
function toInt(_this__u8e3s4) {
  var tmp0_elvis_lhs = toIntOrNull(_this__u8e3s4);
  var tmp;
  if (tmp0_elvis_lhs == null) {
    numberFormatError(_this__u8e3s4);
  } else {
    tmp = tmp0_elvis_lhs;
  }
  return tmp;
}
function digitOf(char, radix) {
  // Inline function 'kotlin.let' call
  var it = Char__compareTo_impl_ypi4mb(char, _Char___init__impl__6a9atx(48)) >= 0 && Char__compareTo_impl_ypi4mb(char, _Char___init__impl__6a9atx(57)) <= 0 ? Char__minus_impl_a2frrh(char, _Char___init__impl__6a9atx(48)) : Char__compareTo_impl_ypi4mb(char, _Char___init__impl__6a9atx(65)) >= 0 && Char__compareTo_impl_ypi4mb(char, _Char___init__impl__6a9atx(90)) <= 0 ? Char__minus_impl_a2frrh(char, _Char___init__impl__6a9atx(65)) + 10 | 0 : Char__compareTo_impl_ypi4mb(char, _Char___init__impl__6a9atx(97)) >= 0 && Char__compareTo_impl_ypi4mb(char, _Char___init__impl__6a9atx(122)) <= 0 ? Char__minus_impl_a2frrh(char, _Char___init__impl__6a9atx(97)) + 10 | 0 : Char__compareTo_impl_ypi4mb(char, _Char___init__impl__6a9atx(128)) < 0 ? -1 : Char__compareTo_impl_ypi4mb(char, _Char___init__impl__6a9atx(65313)) >= 0 && Char__compareTo_impl_ypi4mb(char, _Char___init__impl__6a9atx(65338)) <= 0 ? Char__minus_impl_a2frrh(char, _Char___init__impl__6a9atx(65313)) + 10 | 0 : Char__compareTo_impl_ypi4mb(char, _Char___init__impl__6a9atx(65345)) >= 0 && Char__compareTo_impl_ypi4mb(char, _Char___init__impl__6a9atx(65370)) <= 0 ? Char__minus_impl_a2frrh(char, _Char___init__impl__6a9atx(65345)) + 10 | 0 : digitToIntImpl(char);
  return it >= radix ? -1 : it;
}
function Regex_init_$Init$(pattern, option, $this) {
  Regex.call($this, pattern, setOf(option));
  return $this;
}
function Regex_init_$Create$(pattern, option) {
  return Regex_init_$Init$(pattern, option, objectCreate(protoOf(Regex)));
}
function Regex_init_$Init$_0(pattern, $this) {
  Regex.call($this, pattern, emptySet());
  return $this;
}
function Regex_init_$Create$_0(pattern) {
  return Regex_init_$Init$_0(pattern, objectCreate(protoOf(Regex)));
}
function Companion_3() {
  Companion_instance_3 = this;
  this.q5_1 = new RegExp('[\\\\^$*+?.()|[\\]{}]', 'g');
  this.r5_1 = new RegExp('[\\\\$]', 'g');
  this.s5_1 = new RegExp('\\$', 'g');
}
var Companion_instance_3;
function Companion_getInstance_3() {
  if (Companion_instance_3 == null)
    new Companion_3();
  return Companion_instance_3;
}
function Regex$replace$lambda($replacement) {
  return function (it) {
    return substituteGroupRefs(it, $replacement);
  };
}
function Regex(pattern, options) {
  Companion_getInstance_3();
  this.t5_1 = pattern;
  this.u5_1 = toSet_0(options);
  this.v5_1 = new RegExp(pattern, toFlags(options, 'gu'));
  this.w5_1 = null;
  this.x5_1 = null;
}
protoOf(Regex).y5 = function (input, startIndex) {
  if (startIndex < 0 || startIndex > charSequenceLength(input)) {
    throw IndexOutOfBoundsException_init_$Create$_0('Start index out of bounds: ' + startIndex + ', input length: ' + charSequenceLength(input));
  }
  return findNext(this.v5_1, toString_1(input), startIndex, this.v5_1);
};
protoOf(Regex).z5 = function (input, startIndex, $super) {
  startIndex = startIndex === VOID ? 0 : startIndex;
  return $super === VOID ? this.y5(input, startIndex) : $super.y5.call(this, input, startIndex);
};
protoOf(Regex).a6 = function (input, replacement) {
  if (!contains_2(replacement, _Char___init__impl__6a9atx(92)) && !contains_2(replacement, _Char___init__impl__6a9atx(36))) {
    var tmp0 = toString_1(input);
    // Inline function 'kotlin.text.nativeReplace' call
    var pattern = this.v5_1;
    // Inline function 'kotlin.js.asDynamic' call
    return tmp0.replace(pattern, replacement);
  }
  return this.b6(input, Regex$replace$lambda(replacement));
};
protoOf(Regex).b6 = function (input, transform) {
  var match = this.z5(input);
  if (match == null)
    return toString_1(input);
  var lastStart = 0;
  var length = charSequenceLength(input);
  var sb = StringBuilder_init_$Create$(length);
  do {
    var foundMatch = ensureNotNull(match);
    sb.l5(input, lastStart, foundMatch.c6().g6());
    sb.e(transform(foundMatch));
    lastStart = foundMatch.c6().h6() + 1 | 0;
    match = foundMatch.l();
  }
   while (lastStart < length && !(match == null));
  if (lastStart < length) {
    sb.l5(input, lastStart, length);
  }
  return sb.toString();
};
protoOf(Regex).toString = function () {
  return this.v5_1.toString();
};
var static_init_called;
function static_init() {
  if (static_init_called)
    return Unit_instance;
  static_init_called = true;
  RegexOption_IGNORE_CASE_instance = new RegexOption('IGNORE_CASE', 0, 'i');
  RegexOption_MULTILINE_instance = new RegexOption('MULTILINE', 1, 'm');
}
var RegexOption_IGNORE_CASE_instance;
var RegexOption_MULTILINE_instance;
function RegexOption(name, ordinal, value) {
  Enum.call(this, name, ordinal);
  this.k6_1 = value;
}
function toFlags(_this__u8e3s4, prepend) {
  return joinToString_0(_this__u8e3s4, '', prepend, VOID, VOID, VOID, toFlags$lambda);
}
function findNext(_this__u8e3s4, input, from, nextPattern) {
  _this__u8e3s4.lastIndex = from;
  var match = _this__u8e3s4.exec(input);
  if (match == null)
    return null;
  var range = numberRangeToNumber(match.index, _this__u8e3s4.lastIndex - 1 | 0);
  return new findNext$1(range, match, nextPattern, input);
}
function substituteGroupRefs(match, replacement) {
  var index = 0;
  var result = StringBuilder_init_$Create$_0();
  while (index < replacement.length) {
    var _unary__edvuaz = index;
    index = _unary__edvuaz + 1 | 0;
    var char = charCodeAt(replacement, _unary__edvuaz);
    if (char === _Char___init__impl__6a9atx(92)) {
      if (index === replacement.length)
        throw IllegalArgumentException_init_$Create$_0('The Char to be escaped is missing');
      var _unary__edvuaz_0 = index;
      index = _unary__edvuaz_0 + 1 | 0;
      result.b5(charCodeAt(replacement, _unary__edvuaz_0));
    } else if (char === _Char___init__impl__6a9atx(36)) {
      if (index === replacement.length)
        throw IllegalArgumentException_init_$Create$_0('Capturing group index is missing');
      if (charCodeAt(replacement, index) === _Char___init__impl__6a9atx(123)) {
        index = index + 1 | 0;
        var endIndex = readGroupName(replacement, index);
        if (index === endIndex)
          throw IllegalArgumentException_init_$Create$_0('Named capturing group reference should have a non-empty name');
        if (endIndex === replacement.length || !(charCodeAt(replacement, endIndex) === _Char___init__impl__6a9atx(125)))
          throw IllegalArgumentException_init_$Create$_0("Named capturing group reference is missing trailing '}'");
        var groupName = substring(replacement, index, endIndex);
        var tmp0_safe_receiver = get(match.l6(), groupName);
        var tmp1_elvis_lhs = tmp0_safe_receiver == null ? null : tmp0_safe_receiver.m6_1;
        result.a5(tmp1_elvis_lhs == null ? '' : tmp1_elvis_lhs);
        index = endIndex + 1 | 0;
      } else {
        var containsArg = charCodeAt(replacement, index);
        if (!(_Char___init__impl__6a9atx(48) <= containsArg ? containsArg <= _Char___init__impl__6a9atx(57) : false))
          throw IllegalArgumentException_init_$Create$_0('Invalid capturing group reference');
        var groups = match.l6();
        var endIndex_0 = readGroupIndex(replacement, index, groups.m());
        var groupIndex = toInt(substring(replacement, index, endIndex_0));
        if (groupIndex >= groups.m())
          throw IndexOutOfBoundsException_init_$Create$_0('Group with index ' + groupIndex + ' does not exist');
        var tmp2_safe_receiver = groups.n(groupIndex);
        var tmp3_elvis_lhs = tmp2_safe_receiver == null ? null : tmp2_safe_receiver.m6_1;
        result.a5(tmp3_elvis_lhs == null ? '' : tmp3_elvis_lhs);
        index = endIndex_0;
      }
    } else {
      result.b5(char);
    }
  }
  return result.toString();
}
function MatchGroup(value) {
  this.m6_1 = value;
}
protoOf(MatchGroup).toString = function () {
  return 'MatchGroup(value=' + this.m6_1 + ')';
};
protoOf(MatchGroup).hashCode = function () {
  return getStringHashCode(this.m6_1);
};
protoOf(MatchGroup).equals = function (other) {
  if (this === other)
    return true;
  if (!(other instanceof MatchGroup))
    return false;
  if (!(this.m6_1 === other.m6_1))
    return false;
  return true;
};
function readGroupName(_this__u8e3s4, startIndex) {
  var index = startIndex;
  $l$loop: while (index < _this__u8e3s4.length) {
    if (charCodeAt(_this__u8e3s4, index) === _Char___init__impl__6a9atx(125)) {
      break $l$loop;
    } else {
      index = index + 1 | 0;
    }
  }
  return index;
}
function get(_this__u8e3s4, name) {
  var tmp0_elvis_lhs = isInterface(_this__u8e3s4, MatchNamedGroupCollection) ? _this__u8e3s4 : null;
  var tmp;
  if (tmp0_elvis_lhs == null) {
    throw UnsupportedOperationException_init_$Create$_0('Retrieving groups by name is not supported on this platform.');
  } else {
    tmp = tmp0_elvis_lhs;
  }
  var namedGroups = tmp;
  return namedGroups.n6(name);
}
function readGroupIndex(_this__u8e3s4, startIndex, groupCount) {
  var index = startIndex + 1 | 0;
  var groupIndex = Char__minus_impl_a2frrh(charCodeAt(_this__u8e3s4, startIndex), _Char___init__impl__6a9atx(48));
  $l$loop_0: while (true) {
    var tmp;
    if (index < _this__u8e3s4.length) {
      var containsArg = charCodeAt(_this__u8e3s4, index);
      tmp = _Char___init__impl__6a9atx(48) <= containsArg ? containsArg <= _Char___init__impl__6a9atx(57) : false;
    } else {
      tmp = false;
    }
    if (!tmp) {
      break $l$loop_0;
    }
    var newGroupIndex = imul_0(groupIndex, 10) + Char__minus_impl_a2frrh(charCodeAt(_this__u8e3s4, index), _Char___init__impl__6a9atx(48)) | 0;
    if (0 <= newGroupIndex ? newGroupIndex < groupCount : false) {
      groupIndex = newGroupIndex;
      index = index + 1 | 0;
    } else {
      break $l$loop_0;
    }
  }
  return index;
}
function toFlags$lambda(it) {
  return it.k6_1;
}
function findNext$o$groups$o$iterator$lambda(this$0) {
  return function (it) {
    return this$0.n(it);
  };
}
function hasOwnPrototypeProperty($this, o, name) {
  // Inline function 'kotlin.js.unsafeCast' call
  return Object.prototype.hasOwnProperty.call(o, name);
}
function advanceToNextCharacter($this, index) {
  if (index < get_lastIndex_5($this.w6_1)) {
    // Inline function 'kotlin.js.asDynamic' call
    // Inline function 'kotlin.js.unsafeCast' call
    var code1 = $this.w6_1.charCodeAt(index);
    if (55296 <= code1 ? code1 <= 56319 : false) {
      // Inline function 'kotlin.js.asDynamic' call
      // Inline function 'kotlin.js.unsafeCast' call
      var code2 = $this.w6_1.charCodeAt(index + 1 | 0);
      if (56320 <= code2 ? code2 <= 57343 : false) {
        return index + 2 | 0;
      }
    }
  }
  return index + 1 | 0;
}
function findNext$1$groups$1($match, this$0) {
  this.o6_1 = $match;
  this.p6_1 = this$0;
  AbstractCollection.call(this);
}
protoOf(findNext$1$groups$1).m = function () {
  return this.o6_1.length;
};
protoOf(findNext$1$groups$1).j = function () {
  var tmp = asSequence(get_indices_2(this));
  return map(tmp, findNext$o$groups$o$iterator$lambda(this)).j();
};
protoOf(findNext$1$groups$1).n = function (index) {
  // Inline function 'kotlin.js.get' call
  // Inline function 'kotlin.js.asDynamic' call
  var tmp0_safe_receiver = this.o6_1[index];
  var tmp;
  if (tmp0_safe_receiver == null) {
    tmp = null;
  } else {
    // Inline function 'kotlin.let' call
    tmp = new MatchGroup(tmp0_safe_receiver);
  }
  return tmp;
};
protoOf(findNext$1$groups$1).n6 = function (name) {
  // Inline function 'kotlin.js.asDynamic' call
  var tmp0_elvis_lhs = this.o6_1.groups;
  var tmp;
  if (tmp0_elvis_lhs == null) {
    throw IllegalArgumentException_init_$Create$_0('Capturing group with name {' + name + '} does not exist. No named capturing group was defined in Regex');
  } else {
    tmp = tmp0_elvis_lhs;
  }
  var groups = tmp;
  if (!hasOwnPrototypeProperty(this.p6_1, groups, name))
    throw IllegalArgumentException_init_$Create$_0('Capturing group with name {' + name + '} does not exist');
  var value = groups[name];
  var tmp_0;
  if (value == undefined) {
    tmp_0 = null;
  } else {
    tmp_0 = new MatchGroup((!(value == null) ? typeof value === 'string' : false) ? value : THROW_CCE());
  }
  return tmp_0;
};
function findNext$1$groupValues$1($match) {
  this.x6_1 = $match;
  AbstractList.call(this);
}
protoOf(findNext$1$groupValues$1).m = function () {
  return this.x6_1.length;
};
protoOf(findNext$1$groupValues$1).n = function (index) {
  // Inline function 'kotlin.js.get' call
  // Inline function 'kotlin.js.asDynamic' call
  var tmp0_elvis_lhs = this.x6_1[index];
  return tmp0_elvis_lhs == null ? '' : tmp0_elvis_lhs;
};
function findNext$1($range, $match, $nextPattern, $input) {
  this.t6_1 = $range;
  this.u6_1 = $match;
  this.v6_1 = $nextPattern;
  this.w6_1 = $input;
  this.q6_1 = $range;
  var tmp = this;
  tmp.r6_1 = new findNext$1$groups$1($match, this);
  this.s6_1 = null;
}
protoOf(findNext$1).c6 = function () {
  return this.q6_1;
};
protoOf(findNext$1).l6 = function () {
  return this.r6_1;
};
protoOf(findNext$1).y6 = function () {
  if (this.s6_1 == null) {
    var tmp = this;
    tmp.s6_1 = new findNext$1$groupValues$1(this.u6_1);
  }
  return ensureNotNull(this.s6_1);
};
protoOf(findNext$1).l = function () {
  return findNext(this.v6_1, this.w6_1, this.t6_1.o() ? advanceToNextCharacter(this, this.t6_1.g6()) : this.t6_1.h6() + 1 | 0, this.v6_1);
};
function RegexOption_IGNORE_CASE_getInstance() {
  static_init();
  return RegexOption_IGNORE_CASE_instance;
}
var STRING_CASE_INSENSITIVE_ORDER;
function substring(_this__u8e3s4, startIndex, endIndex) {
  _init_properties_stringJs_kt__bg7zye();
  // Inline function 'kotlin.js.asDynamic' call
  return _this__u8e3s4.substring(startIndex, endIndex);
}
function compareTo_0(_this__u8e3s4, other, ignoreCase) {
  ignoreCase = ignoreCase === VOID ? false : ignoreCase;
  _init_properties_stringJs_kt__bg7zye();
  if (ignoreCase) {
    var n1 = _this__u8e3s4.length;
    var n2 = other.length;
    // Inline function 'kotlin.comparisons.minOf' call
    var min = Math.min(n1, n2);
    if (min === 0)
      return n1 - n2 | 0;
    var inductionVariable = 0;
    if (inductionVariable < min)
      do {
        var index = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var thisChar = charCodeAt(_this__u8e3s4, index);
        var otherChar = charCodeAt(other, index);
        if (!(thisChar === otherChar)) {
          thisChar = uppercaseChar(thisChar);
          otherChar = uppercaseChar(otherChar);
          if (!(thisChar === otherChar)) {
            // Inline function 'kotlin.text.lowercaseChar' call
            // Inline function 'kotlin.text.lowercase' call
            var this_0 = thisChar;
            // Inline function 'kotlin.js.asDynamic' call
            // Inline function 'kotlin.js.unsafeCast' call
            var tmp$ret$2 = toString(this_0).toLowerCase();
            thisChar = charCodeAt(tmp$ret$2, 0);
            // Inline function 'kotlin.text.lowercaseChar' call
            // Inline function 'kotlin.text.lowercase' call
            var this_1 = otherChar;
            // Inline function 'kotlin.js.asDynamic' call
            // Inline function 'kotlin.js.unsafeCast' call
            var tmp$ret$6 = toString(this_1).toLowerCase();
            otherChar = charCodeAt(tmp$ret$6, 0);
            if (!(thisChar === otherChar)) {
              return Char__compareTo_impl_ypi4mb(thisChar, otherChar);
            }
          }
        }
      }
       while (inductionVariable < min);
    return n1 - n2 | 0;
  } else {
    return compareTo(_this__u8e3s4, other);
  }
}
function sam$kotlin_Comparator$0(function_0) {
  this.z6_1 = function_0;
}
protoOf(sam$kotlin_Comparator$0).a7 = function (a, b) {
  return this.z6_1(a, b);
};
protoOf(sam$kotlin_Comparator$0).compare = function (a, b) {
  return this.a7(a, b);
};
protoOf(sam$kotlin_Comparator$0).n1 = function () {
  return this.z6_1;
};
protoOf(sam$kotlin_Comparator$0).equals = function (other) {
  var tmp;
  if (!(other == null) ? isInterface(other, Comparator) : false) {
    var tmp_0;
    if (!(other == null) ? isInterface(other, FunctionAdapter) : false) {
      tmp_0 = equals(this.n1(), other.n1());
    } else {
      tmp_0 = false;
    }
    tmp = tmp_0;
  } else {
    tmp = false;
  }
  return tmp;
};
protoOf(sam$kotlin_Comparator$0).hashCode = function () {
  return hashCode_0(this.n1());
};
function STRING_CASE_INSENSITIVE_ORDER$lambda(a, b) {
  _init_properties_stringJs_kt__bg7zye();
  return compareTo_0(a, b, true);
}
var properties_initialized_stringJs_kt_nta8o4;
function _init_properties_stringJs_kt__bg7zye() {
  if (!properties_initialized_stringJs_kt_nta8o4) {
    properties_initialized_stringJs_kt_nta8o4 = true;
    var tmp = STRING_CASE_INSENSITIVE_ORDER$lambda;
    STRING_CASE_INSENSITIVE_ORDER = new sam$kotlin_Comparator$0(tmp);
  }
}
function endsWith(_this__u8e3s4, suffix, ignoreCase) {
  ignoreCase = ignoreCase === VOID ? false : ignoreCase;
  if (!ignoreCase) {
    // Inline function 'kotlin.text.nativeEndsWith' call
    // Inline function 'kotlin.js.asDynamic' call
    return _this__u8e3s4.endsWith(suffix);
  } else
    return regionMatches(_this__u8e3s4, _this__u8e3s4.length - suffix.length | 0, suffix, 0, suffix.length, ignoreCase);
}
function regionMatches(_this__u8e3s4, thisOffset, other, otherOffset, length, ignoreCase) {
  ignoreCase = ignoreCase === VOID ? false : ignoreCase;
  return regionMatchesImpl(_this__u8e3s4, thisOffset, other, otherOffset, length, ignoreCase);
}
function AbstractCollection$toString$lambda(this$0) {
  return function (it) {
    return it === this$0 ? '(this Collection)' : toString_0(it);
  };
}
function AbstractCollection() {
}
protoOf(AbstractCollection).p = function (element) {
  var tmp$ret$0;
  $l$block_0: {
    // Inline function 'kotlin.collections.any' call
    var tmp;
    if (isInterface(this, Collection)) {
      tmp = this.o();
    } else {
      tmp = false;
    }
    if (tmp) {
      tmp$ret$0 = false;
      break $l$block_0;
    }
    var _iterator__ex2g4s = this.j();
    while (_iterator__ex2g4s.k()) {
      var element_0 = _iterator__ex2g4s.l();
      if (equals(element_0, element)) {
        tmp$ret$0 = true;
        break $l$block_0;
      }
    }
    tmp$ret$0 = false;
  }
  return tmp$ret$0;
};
protoOf(AbstractCollection).x = function (elements) {
  var tmp$ret$0;
  $l$block_0: {
    // Inline function 'kotlin.collections.all' call
    var tmp;
    if (isInterface(elements, Collection)) {
      tmp = elements.o();
    } else {
      tmp = false;
    }
    if (tmp) {
      tmp$ret$0 = true;
      break $l$block_0;
    }
    var _iterator__ex2g4s = elements.j();
    while (_iterator__ex2g4s.k()) {
      var element = _iterator__ex2g4s.l();
      if (!this.p(element)) {
        tmp$ret$0 = false;
        break $l$block_0;
      }
    }
    tmp$ret$0 = true;
  }
  return tmp$ret$0;
};
protoOf(AbstractCollection).o = function () {
  return this.m() === 0;
};
protoOf(AbstractCollection).toString = function () {
  return joinToString_0(this, ', ', '[', ']', VOID, VOID, AbstractCollection$toString$lambda(this));
};
protoOf(AbstractCollection).toArray = function () {
  return collectionToArray(this);
};
function IteratorImpl_0($outer) {
  this.c7_1 = $outer;
  this.b7_1 = 0;
}
protoOf(IteratorImpl_0).k = function () {
  return this.b7_1 < this.c7_1.m();
};
protoOf(IteratorImpl_0).l = function () {
  if (!this.k())
    throw NoSuchElementException_init_$Create$();
  var _unary__edvuaz = this.b7_1;
  this.b7_1 = _unary__edvuaz + 1 | 0;
  return this.c7_1.n(_unary__edvuaz);
};
function ListIteratorImpl_0($outer, index) {
  this.f7_1 = $outer;
  IteratorImpl_0.call(this, $outer);
  Companion_instance_4.a2(index, this.f7_1.m());
  this.b7_1 = index;
}
function Companion_4() {
  this.o1_1 = 2147483639;
}
protoOf(Companion_4).h2 = function (index, size) {
  if (index < 0 || index >= size) {
    throw IndexOutOfBoundsException_init_$Create$_0('index: ' + index + ', size: ' + size);
  }
};
protoOf(Companion_4).a2 = function (index, size) {
  if (index < 0 || index > size) {
    throw IndexOutOfBoundsException_init_$Create$_0('index: ' + index + ', size: ' + size);
  }
};
protoOf(Companion_4).p1 = function (fromIndex, toIndex, size) {
  if (fromIndex < 0 || toIndex > size) {
    throw IndexOutOfBoundsException_init_$Create$_0('fromIndex: ' + fromIndex + ', toIndex: ' + toIndex + ', size: ' + size);
  }
  if (fromIndex > toIndex) {
    throw IllegalArgumentException_init_$Create$_0('fromIndex: ' + fromIndex + ' > toIndex: ' + toIndex);
  }
};
protoOf(Companion_4).p5 = function (startIndex, endIndex, size) {
  if (startIndex < 0 || endIndex > size) {
    throw IndexOutOfBoundsException_init_$Create$_0('startIndex: ' + startIndex + ', endIndex: ' + endIndex + ', size: ' + size);
  }
  if (startIndex > endIndex) {
    throw IllegalArgumentException_init_$Create$_0('startIndex: ' + startIndex + ' > endIndex: ' + endIndex);
  }
};
protoOf(Companion_4).d4 = function (oldCapacity, minCapacity) {
  var newCapacity = oldCapacity + (oldCapacity >> 1) | 0;
  if ((newCapacity - minCapacity | 0) < 0)
    newCapacity = minCapacity;
  if ((newCapacity - 2147483639 | 0) > 0)
    newCapacity = minCapacity > 2147483639 ? 2147483647 : 2147483639;
  return newCapacity;
};
protoOf(Companion_4).k2 = function (c) {
  var hashCode = 1;
  var _iterator__ex2g4s = c.j();
  while (_iterator__ex2g4s.k()) {
    var e = _iterator__ex2g4s.l();
    var tmp = imul_0(31, hashCode);
    var tmp1_elvis_lhs = e == null ? null : hashCode_0(e);
    hashCode = tmp + (tmp1_elvis_lhs == null ? 0 : tmp1_elvis_lhs) | 0;
  }
  return hashCode;
};
protoOf(Companion_4).j2 = function (c, other) {
  if (!(c.m() === other.m()))
    return false;
  var otherIterator = other.j();
  var _iterator__ex2g4s = c.j();
  while (_iterator__ex2g4s.k()) {
    var elem = _iterator__ex2g4s.l();
    var elemOther = otherIterator.l();
    if (!equals(elem, elemOther)) {
      return false;
    }
  }
  return true;
};
var Companion_instance_4;
function Companion_getInstance_4() {
  return Companion_instance_4;
}
function AbstractList() {
  AbstractCollection.call(this);
}
protoOf(AbstractList).j = function () {
  return new IteratorImpl_0(this);
};
protoOf(AbstractList).s = function (element) {
  var tmp$ret$0;
  $l$block: {
    // Inline function 'kotlin.collections.indexOfFirst' call
    var index = 0;
    var _iterator__ex2g4s = this.j();
    while (_iterator__ex2g4s.k()) {
      var item = _iterator__ex2g4s.l();
      if (equals(item, element)) {
        tmp$ret$0 = index;
        break $l$block;
      }
      index = index + 1 | 0;
    }
    tmp$ret$0 = -1;
  }
  return tmp$ret$0;
};
protoOf(AbstractList).q = function (index) {
  return new ListIteratorImpl_0(this, index);
};
protoOf(AbstractList).equals = function (other) {
  if (other === this)
    return true;
  if (!(!(other == null) ? isInterface(other, KtList) : false))
    return false;
  return Companion_instance_4.j2(this, other);
};
protoOf(AbstractList).hashCode = function () {
  return Companion_instance_4.k2(this);
};
function toString_2($this, entry) {
  return toString_3($this, entry.y()) + '=' + toString_3($this, entry.z());
}
function toString_3($this, o) {
  return o === $this ? '(this Map)' : toString_0(o);
}
function implFindEntry($this, key) {
  var tmp0 = $this.c1();
  var tmp$ret$0;
  $l$block: {
    // Inline function 'kotlin.collections.firstOrNull' call
    var _iterator__ex2g4s = tmp0.j();
    while (_iterator__ex2g4s.k()) {
      var element = _iterator__ex2g4s.l();
      if (equals(element.y(), key)) {
        tmp$ret$0 = element;
        break $l$block;
      }
    }
    tmp$ret$0 = null;
  }
  return tmp$ret$0;
}
function Companion_5() {
}
var Companion_instance_5;
function Companion_getInstance_5() {
  return Companion_instance_5;
}
function AbstractMap$toString$lambda(this$0) {
  return function (it) {
    return toString_2(this$0, it);
  };
}
function AbstractMap() {
  this.q2_1 = null;
  this.r2_1 = null;
}
protoOf(AbstractMap).a1 = function (key) {
  return !(implFindEntry(this, key) == null);
};
protoOf(AbstractMap).s2 = function (entry) {
  if (!(!(entry == null) ? isInterface(entry, Entry) : false))
    return false;
  var key = entry.y();
  var value = entry.z();
  // Inline function 'kotlin.collections.get' call
  var ourValue = (isInterface(this, KtMap) ? this : THROW_CCE()).b1(key);
  if (!equals(value, ourValue)) {
    return false;
  }
  var tmp;
  if (ourValue == null) {
    // Inline function 'kotlin.collections.containsKey' call
    tmp = !(isInterface(this, KtMap) ? this : THROW_CCE()).a1(key);
  } else {
    tmp = false;
  }
  if (tmp) {
    return false;
  }
  return true;
};
protoOf(AbstractMap).equals = function (other) {
  if (other === this)
    return true;
  if (!(!(other == null) ? isInterface(other, KtMap) : false))
    return false;
  if (!(this.m() === other.m()))
    return false;
  var tmp0 = other.c1();
  var tmp$ret$0;
  $l$block_0: {
    // Inline function 'kotlin.collections.all' call
    var tmp;
    if (isInterface(tmp0, Collection)) {
      tmp = tmp0.o();
    } else {
      tmp = false;
    }
    if (tmp) {
      tmp$ret$0 = true;
      break $l$block_0;
    }
    var _iterator__ex2g4s = tmp0.j();
    while (_iterator__ex2g4s.k()) {
      var element = _iterator__ex2g4s.l();
      if (!this.s2(element)) {
        tmp$ret$0 = false;
        break $l$block_0;
      }
    }
    tmp$ret$0 = true;
  }
  return tmp$ret$0;
};
protoOf(AbstractMap).b1 = function (key) {
  var tmp0_safe_receiver = implFindEntry(this, key);
  return tmp0_safe_receiver == null ? null : tmp0_safe_receiver.z();
};
protoOf(AbstractMap).hashCode = function () {
  return hashCode_0(this.c1());
};
protoOf(AbstractMap).m = function () {
  return this.c1().m();
};
protoOf(AbstractMap).toString = function () {
  var tmp = this.c1();
  return joinToString_0(tmp, ', ', '{', '}', VOID, VOID, AbstractMap$toString$lambda(this));
};
function Companion_6() {
}
protoOf(Companion_6).u2 = function (c) {
  var hashCode = 0;
  var _iterator__ex2g4s = c.j();
  while (_iterator__ex2g4s.k()) {
    var element = _iterator__ex2g4s.l();
    var tmp = hashCode;
    var tmp1_elvis_lhs = element == null ? null : hashCode_0(element);
    hashCode = tmp + (tmp1_elvis_lhs == null ? 0 : tmp1_elvis_lhs) | 0;
  }
  return hashCode;
};
protoOf(Companion_6).t2 = function (c, other) {
  if (!(c.m() === other.m()))
    return false;
  return c.x(other);
};
var Companion_instance_6;
function Companion_getInstance_6() {
  return Companion_instance_6;
}
function get_lastIndex_4(_this__u8e3s4) {
  return _this__u8e3s4.m() - 1 | 0;
}
function throwIndexOverflow() {
  throw ArithmeticException_init_$Create$_0('Index overflow has happened.');
}
function collectionToArrayCommonImpl(collection) {
  if (collection.o()) {
    // Inline function 'kotlin.emptyArray' call
    return [];
  }
  // Inline function 'kotlin.arrayOfNulls' call
  var size = collection.m();
  var destination = Array(size);
  var iterator = collection.j();
  var index = 0;
  while (iterator.k()) {
    var _unary__edvuaz = index;
    index = _unary__edvuaz + 1 | 0;
    destination[_unary__edvuaz] = iterator.l();
  }
  return destination;
}
function listOf_0(elements) {
  return elements.length > 0 ? asList(elements) : emptyList();
}
function emptyList() {
  return EmptyList_getInstance();
}
function get_indices_2(_this__u8e3s4) {
  return numberRangeToNumber(0, _this__u8e3s4.m() - 1 | 0);
}
function EmptyList() {
  EmptyList_instance = this;
  this.g7_1 = new Long(-1478467534, -1720727600);
}
protoOf(EmptyList).equals = function (other) {
  var tmp;
  if (!(other == null) ? isInterface(other, KtList) : false) {
    tmp = other.o();
  } else {
    tmp = false;
  }
  return tmp;
};
protoOf(EmptyList).hashCode = function () {
  return 1;
};
protoOf(EmptyList).toString = function () {
  return '[]';
};
protoOf(EmptyList).m = function () {
  return 0;
};
protoOf(EmptyList).o = function () {
  return true;
};
protoOf(EmptyList).h7 = function (element) {
  return false;
};
protoOf(EmptyList).p = function (element) {
  if (!false)
    return false;
  var tmp;
  if (false) {
    tmp = element;
  } else {
    tmp = THROW_CCE();
  }
  return this.h7(tmp);
};
protoOf(EmptyList).n = function (index) {
  throw IndexOutOfBoundsException_init_$Create$_0("Empty list doesn't contain element at index " + index + '.');
};
protoOf(EmptyList).i7 = function (element) {
  return -1;
};
protoOf(EmptyList).s = function (element) {
  if (!false)
    return -1;
  var tmp;
  if (false) {
    tmp = element;
  } else {
    tmp = THROW_CCE();
  }
  return this.i7(tmp);
};
protoOf(EmptyList).j = function () {
  return EmptyIterator_instance;
};
protoOf(EmptyList).q = function (index) {
  if (!(index === 0))
    throw IndexOutOfBoundsException_init_$Create$_0('Index: ' + index);
  return EmptyIterator_instance;
};
var EmptyList_instance;
function EmptyList_getInstance() {
  if (EmptyList_instance == null)
    new EmptyList();
  return EmptyList_instance;
}
function EmptyIterator() {
}
protoOf(EmptyIterator).k = function () {
  return false;
};
protoOf(EmptyIterator).l = function () {
  throw NoSuchElementException_init_$Create$();
};
var EmptyIterator_instance;
function EmptyIterator_getInstance() {
  return EmptyIterator_instance;
}
function optimizeReadOnlyList(_this__u8e3s4) {
  switch (_this__u8e3s4.m()) {
    case 0:
      return emptyList();
    case 1:
      return listOf(_this__u8e3s4.n(0));
    default:
      return _this__u8e3s4;
  }
}
function throwCountOverflow() {
  throw ArithmeticException_init_$Create$_0('Count overflow has happened.');
}
function collectionSizeOrDefault(_this__u8e3s4, default_0) {
  var tmp;
  if (isInterface(_this__u8e3s4, Collection)) {
    tmp = _this__u8e3s4.m();
  } else {
    tmp = default_0;
  }
  return tmp;
}
function addAll(_this__u8e3s4, elements) {
  if (isInterface(elements, Collection))
    return _this__u8e3s4.r(elements);
  else {
    var result = false;
    var _iterator__ex2g4s = elements.j();
    while (_iterator__ex2g4s.k()) {
      var item = _iterator__ex2g4s.l();
      if (_this__u8e3s4.i(item))
        result = true;
    }
    return result;
  }
}
function IntIterator() {
}
protoOf(IntIterator).l = function () {
  return this.j7();
};
function TransformingSequence$iterator$1(this$0) {
  this.l7_1 = this$0;
  this.k7_1 = this$0.m7_1.j();
}
protoOf(TransformingSequence$iterator$1).l = function () {
  return this.l7_1.n7_1(this.k7_1.l());
};
protoOf(TransformingSequence$iterator$1).k = function () {
  return this.k7_1.k();
};
function TransformingSequence(sequence, transformer) {
  this.m7_1 = sequence;
  this.n7_1 = transformer;
}
protoOf(TransformingSequence).j = function () {
  return new TransformingSequence$iterator$1(this);
};
function setOf_0(elements) {
  return toSet(elements);
}
function emptySet() {
  return EmptySet_getInstance();
}
function optimizeReadOnlySet(_this__u8e3s4) {
  switch (_this__u8e3s4.m()) {
    case 0:
      return emptySet();
    case 1:
      return setOf(_this__u8e3s4.j().l());
    default:
      return _this__u8e3s4;
  }
}
function EmptySet() {
  EmptySet_instance = this;
  this.o7_1 = new Long(1993859828, 793161749);
}
protoOf(EmptySet).equals = function (other) {
  var tmp;
  if (!(other == null) ? isInterface(other, KtSet) : false) {
    tmp = other.o();
  } else {
    tmp = false;
  }
  return tmp;
};
protoOf(EmptySet).hashCode = function () {
  return 0;
};
protoOf(EmptySet).toString = function () {
  return '[]';
};
protoOf(EmptySet).m = function () {
  return 0;
};
protoOf(EmptySet).o = function () {
  return true;
};
protoOf(EmptySet).h7 = function (element) {
  return false;
};
protoOf(EmptySet).p = function (element) {
  if (!false)
    return false;
  var tmp;
  if (false) {
    tmp = element;
  } else {
    tmp = THROW_CCE();
  }
  return this.h7(tmp);
};
protoOf(EmptySet).p7 = function (elements) {
  return elements.o();
};
protoOf(EmptySet).x = function (elements) {
  return this.p7(elements);
};
protoOf(EmptySet).j = function () {
  return EmptyIterator_instance;
};
var EmptySet_instance;
function EmptySet_getInstance() {
  if (EmptySet_instance == null)
    new EmptySet();
  return EmptySet_instance;
}
function hashSetOf(elements) {
  return toCollection(elements, HashSet_init_$Create$_0(mapCapacity(elements.length)));
}
function compareValues(a, b) {
  if (a == null)
    return b == null ? 0 : -1;
  if (b == null)
    return 1;
  return compareTo((!(a == null) ? isComparable(a) : false) ? a : THROW_CCE(), b);
}
function naturalOrder() {
  var tmp = NaturalOrderComparator_instance;
  return isInterface(tmp, Comparator) ? tmp : THROW_CCE();
}
function NaturalOrderComparator() {
}
protoOf(NaturalOrderComparator).q7 = function (a, b) {
  return compareTo(a, b);
};
protoOf(NaturalOrderComparator).compare = function (a, b) {
  var tmp = (!(a == null) ? isComparable(a) : false) ? a : THROW_CCE();
  return this.q7(tmp, (!(b == null) ? isComparable(b) : false) ? b : THROW_CCE());
};
var NaturalOrderComparator_instance;
function NaturalOrderComparator_getInstance() {
  return NaturalOrderComparator_instance;
}
function EnumEntriesList(entries) {
  AbstractList.call(this);
  this.r7_1 = entries;
}
protoOf(EnumEntriesList).m = function () {
  return this.r7_1.length;
};
protoOf(EnumEntriesList).n = function (index) {
  Companion_instance_4.h2(index, this.r7_1.length);
  return this.r7_1[index];
};
protoOf(EnumEntriesList).s7 = function (element) {
  if (element === null)
    return false;
  var target = getOrNull(this.r7_1, element.e1_1);
  return target === element;
};
protoOf(EnumEntriesList).p = function (element) {
  if (!(element instanceof Enum))
    return false;
  return this.s7(element instanceof Enum ? element : THROW_CCE());
};
protoOf(EnumEntriesList).t7 = function (element) {
  if (element === null)
    return -1;
  var ordinal = element.e1_1;
  var target = getOrNull(this.r7_1, ordinal);
  return target === element ? ordinal : -1;
};
protoOf(EnumEntriesList).s = function (element) {
  if (!(element instanceof Enum))
    return -1;
  return this.t7(element instanceof Enum ? element : THROW_CCE());
};
function enumEntries(entries) {
  return new EnumEntriesList(entries);
}
function getProgressionLastElement(start, end, step) {
  var tmp;
  if (step > 0) {
    tmp = start >= end ? end : end - differenceModulo(end, start, step) | 0;
  } else if (step < 0) {
    tmp = start <= end ? end : end + differenceModulo(start, end, -step | 0) | 0;
  } else {
    throw IllegalArgumentException_init_$Create$_0('Step is zero.');
  }
  return tmp;
}
function differenceModulo(a, b, c) {
  return mod(mod(a, c) - mod(b, c) | 0, c);
}
function mod(a, b) {
  var mod = a % b | 0;
  return mod >= 0 ? mod : mod + b | 0;
}
function Default() {
  Default_instance = this;
  Random.call(this);
  this.u7_1 = defaultPlatformRandom();
}
protoOf(Default).v7 = function (bitCount) {
  return this.u7_1.v7(bitCount);
};
protoOf(Default).j7 = function () {
  return this.u7_1.j7();
};
protoOf(Default).w7 = function () {
  return this.u7_1.w7();
};
protoOf(Default).x7 = function (until) {
  return this.u7_1.x7(until);
};
protoOf(Default).y7 = function (from, until) {
  return this.u7_1.y7(from, until);
};
protoOf(Default).z7 = function () {
  return this.u7_1.z7();
};
protoOf(Default).a8 = function () {
  return this.u7_1.a8();
};
var Default_instance;
function Default_getInstance() {
  if (Default_instance == null)
    new Default();
  return Default_instance;
}
function Random() {
  Default_getInstance();
}
protoOf(Random).j7 = function () {
  return this.v7(32);
};
protoOf(Random).w7 = function () {
  var tmp0 = shiftLeft(fromInt(this.j7()), 32);
  // Inline function 'kotlin.Long.plus' call
  var other = this.j7();
  return add(tmp0, fromInt(other));
};
protoOf(Random).x7 = function (until) {
  return this.y7(new Long(0, 0), until);
};
protoOf(Random).y7 = function (from, until) {
  checkRangeBounds(from, until);
  var n = subtract(until, from);
  if (compare(n, new Long(0, 0)) > 0) {
    var rnd;
    if (equalsLong(bitwiseAnd(n, negate(n)), n)) {
      var nLow = convertToInt(n);
      var nHigh = convertToInt(shiftRightUnsigned(n, 32));
      var tmp;
      if (!(nLow === 0)) {
        var bitCount = fastLog2(nLow);
        tmp = bitwiseAnd(fromInt(this.v7(bitCount)), new Long(-1, 0));
      } else if (nHigh === 1) {
        tmp = bitwiseAnd(fromInt(this.j7()), new Long(-1, 0));
      } else {
        var bitCount_0 = fastLog2(nHigh);
        tmp = add(shiftLeft(fromInt(this.v7(bitCount_0)), 32), bitwiseAnd(fromInt(this.j7()), new Long(-1, 0)));
      }
      rnd = tmp;
    } else {
      var v;
      $l$1: do {
        $l$0: do {
          var bits = shiftRightUnsigned(this.w7(), 1);
          v = modulo(bits, n);
        }
         while (false);
        var tmp_0 = subtract(bits, v);
        // Inline function 'kotlin.Long.minus' call
        var tmp$ret$0 = subtract(n, fromInt(1));
      }
       while (compare(add(tmp_0, tmp$ret$0), new Long(0, 0)) < 0);
      rnd = v;
    }
    return add(from, rnd);
  } else {
    while (true) {
      var rnd_0 = this.w7();
      if (compare(from, rnd_0) <= 0 ? compare(rnd_0, until) < 0 : false)
        return rnd_0;
    }
  }
};
protoOf(Random).z7 = function () {
  return !(this.v7(1) === 0);
};
protoOf(Random).a8 = function () {
  return doubleFromParts(this.v7(26), this.v7(27));
};
function Random_0(seed) {
  return XorWowRandom_init_$Create$(seed, seed >> 31);
}
function fastLog2(value) {
  // Inline function 'kotlin.countLeadingZeroBits' call
  return 31 - clz32(value) | 0;
}
function checkRangeBounds(from, until) {
  // Inline function 'kotlin.require' call
  if (!(compare(until, from) > 0)) {
    var message = boundsErrorMessage(from, until);
    throw IllegalArgumentException_init_$Create$_0(toString_1(message));
  }
  return Unit_instance;
}
function boundsErrorMessage(from, until) {
  return 'Random range is empty: [' + toString_1(from) + ', ' + toString_1(until) + ').';
}
function takeUpperBits(_this__u8e3s4, bitCount) {
  return (_this__u8e3s4 >>> (32 - bitCount | 0) | 0) & (-bitCount | 0) >> 31;
}
function XorWowRandom_init_$Init$(seed1, seed2, $this) {
  XorWowRandom.call($this, seed1, seed2, 0, 0, ~seed1, seed1 << 10 ^ (seed2 >>> 4 | 0));
  return $this;
}
function XorWowRandom_init_$Create$(seed1, seed2) {
  return XorWowRandom_init_$Init$(seed1, seed2, objectCreate(protoOf(XorWowRandom)));
}
function checkInvariants($this) {
  // Inline function 'kotlin.require' call
  if (!!(($this.b8_1 | $this.c8_1 | $this.d8_1 | $this.e8_1 | $this.f8_1) === 0)) {
    var message = 'Initial state must have at least one non-zero element.';
    throw IllegalArgumentException_init_$Create$_0(toString_1(message));
  }
}
function Companion_7() {
  Companion_instance_7 = this;
  this.h8_1 = new Long(0, 0);
}
var Companion_instance_7;
function Companion_getInstance_7() {
  if (Companion_instance_7 == null) {
    Default_getInstance();
    new Companion_7();
  }
  return Companion_instance_7;
}
function XorWowRandom(x, y, z, w, v, addend) {
  Companion_getInstance_7();
  Random.call(this);
  this.b8_1 = x;
  this.c8_1 = y;
  this.d8_1 = z;
  this.e8_1 = w;
  this.f8_1 = v;
  this.g8_1 = addend;
  checkInvariants(this);
  // Inline function 'kotlin.repeat' call
  var inductionVariable = 0;
  if (inductionVariable < 64)
    do {
      var index = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      this.j7();
    }
     while (inductionVariable < 64);
}
protoOf(XorWowRandom).j7 = function () {
  var t = this.b8_1;
  t = t ^ (t >>> 2 | 0);
  this.b8_1 = this.c8_1;
  this.c8_1 = this.d8_1;
  this.d8_1 = this.e8_1;
  var v0 = this.f8_1;
  this.e8_1 = v0;
  t = t ^ t << 1 ^ v0 ^ v0 << 4;
  this.f8_1 = t;
  this.g8_1 = this.g8_1 + 362437 | 0;
  return t + this.g8_1 | 0;
};
protoOf(XorWowRandom).v7 = function (bitCount) {
  return takeUpperBits(this.j7(), bitCount);
};
function Companion_8() {
  Companion_instance_8 = this;
  this.u_1 = new IntRange(1, 0);
}
var Companion_instance_8;
function Companion_getInstance_8() {
  if (Companion_instance_8 == null) {
    Companion_instance_9;
    new Companion_8();
  }
  return Companion_instance_8;
}
function IntRange(start, endInclusive) {
  Companion_getInstance_8();
  IntProgression.call(this, start, endInclusive, 1);
}
protoOf(IntRange).g6 = function () {
  return this.i8_1;
};
protoOf(IntRange).h6 = function () {
  return this.j8_1;
};
protoOf(IntRange).l8 = function () {
  if (this.j8_1 === 2147483647) {
    // Inline function 'kotlin.error' call
    var message = 'Cannot return the exclusive upper bound of a range that includes MAX_VALUE.';
    throw IllegalStateException_init_$Create$_0(toString_1(message));
  }
  return this.j8_1 + 1 | 0;
};
protoOf(IntRange).m8 = function (value) {
  return this.i8_1 <= value && value <= this.j8_1;
};
protoOf(IntRange).n8 = function (value) {
  return this.m8(typeof value === 'number' ? value : THROW_CCE());
};
protoOf(IntRange).o = function () {
  return this.i8_1 > this.j8_1;
};
protoOf(IntRange).equals = function (other) {
  var tmp;
  if (other instanceof IntRange) {
    tmp = this.o() && other.o() || (this.i8_1 === other.i8_1 && this.j8_1 === other.j8_1);
  } else {
    tmp = false;
  }
  return tmp;
};
protoOf(IntRange).hashCode = function () {
  return this.o() ? -1 : imul_0(31, this.i8_1) + this.j8_1 | 0;
};
protoOf(IntRange).toString = function () {
  return '' + this.i8_1 + '..' + this.j8_1;
};
function IntProgressionIterator(first, last, step) {
  IntIterator.call(this);
  this.o8_1 = step;
  this.p8_1 = last;
  this.q8_1 = this.o8_1 > 0 ? first <= last : first >= last;
  this.r8_1 = this.q8_1 ? first : this.p8_1;
}
protoOf(IntProgressionIterator).k = function () {
  return this.q8_1;
};
protoOf(IntProgressionIterator).j7 = function () {
  var value = this.r8_1;
  if (value === this.p8_1) {
    if (!this.q8_1)
      throw NoSuchElementException_init_$Create$();
    this.q8_1 = false;
  } else {
    this.r8_1 = this.r8_1 + this.o8_1 | 0;
  }
  return value;
};
function Companion_9() {
}
protoOf(Companion_9).v = function (rangeStart, rangeEnd, step) {
  return new IntProgression(rangeStart, rangeEnd, step);
};
var Companion_instance_9;
function Companion_getInstance_9() {
  return Companion_instance_9;
}
function IntProgression(start, endInclusive, step) {
  if (step === 0)
    throw IllegalArgumentException_init_$Create$_0('Step must be non-zero.');
  if (step === -2147483648)
    throw IllegalArgumentException_init_$Create$_0('Step must be greater than Int.MIN_VALUE to avoid overflow on negation.');
  this.i8_1 = start;
  this.j8_1 = getProgressionLastElement(start, endInclusive, step);
  this.k8_1 = step;
}
protoOf(IntProgression).j = function () {
  return new IntProgressionIterator(this.i8_1, this.j8_1, this.k8_1);
};
protoOf(IntProgression).o = function () {
  return this.k8_1 > 0 ? this.i8_1 > this.j8_1 : this.i8_1 < this.j8_1;
};
protoOf(IntProgression).equals = function (other) {
  var tmp;
  if (other instanceof IntProgression) {
    tmp = this.o() && other.o() || (this.i8_1 === other.i8_1 && this.j8_1 === other.j8_1 && this.k8_1 === other.k8_1);
  } else {
    tmp = false;
  }
  return tmp;
};
protoOf(IntProgression).hashCode = function () {
  return this.o() ? -1 : imul_0(31, imul_0(31, this.i8_1) + this.j8_1 | 0) + this.k8_1 | 0;
};
protoOf(IntProgression).toString = function () {
  return this.k8_1 > 0 ? '' + this.i8_1 + '..' + this.j8_1 + ' step ' + this.k8_1 : '' + this.i8_1 + ' downTo ' + this.j8_1 + ' step ' + (-this.k8_1 | 0);
};
function OpenEndRange() {
}
function rangeUntil(_this__u8e3s4, that) {
  return new OpenEndFloatRange(_this__u8e3s4, that);
}
function OpenEndFloatRange(start, endExclusive) {
  this.s8_1 = start;
  this.t8_1 = endExclusive;
}
protoOf(OpenEndFloatRange).g6 = function () {
  return this.s8_1;
};
protoOf(OpenEndFloatRange).l8 = function () {
  return this.t8_1;
};
protoOf(OpenEndFloatRange).u8 = function (value) {
  return value >= this.s8_1 && value < this.t8_1;
};
protoOf(OpenEndFloatRange).n8 = function (value) {
  return this.u8(typeof value === 'number' ? value : THROW_CCE());
};
protoOf(OpenEndFloatRange).o = function () {
  return !(this.s8_1 < this.t8_1);
};
protoOf(OpenEndFloatRange).equals = function (other) {
  var tmp;
  if (other instanceof OpenEndFloatRange) {
    tmp = this.o() && other.o() || (this.s8_1 === other.s8_1 && this.t8_1 === other.t8_1);
  } else {
    tmp = false;
  }
  return tmp;
};
protoOf(OpenEndFloatRange).hashCode = function () {
  return this.o() ? -1 : imul_0(31, getNumberHashCode(this.s8_1)) + getNumberHashCode(this.t8_1) | 0;
};
protoOf(OpenEndFloatRange).toString = function () {
  return '' + this.s8_1 + '..<' + this.t8_1;
};
function appendElement(_this__u8e3s4, element, transform) {
  if (!(transform == null))
    _this__u8e3s4.e(transform(element));
  else {
    if (element == null ? true : isCharSequence(element))
      _this__u8e3s4.e(element);
    else {
      if (element instanceof Char)
        _this__u8e3s4.b5(element.v8_1);
      else {
        _this__u8e3s4.e(toString_1(element));
      }
    }
  }
}
function equals_0(_this__u8e3s4, other, ignoreCase) {
  ignoreCase = ignoreCase === VOID ? false : ignoreCase;
  if (_this__u8e3s4 === other)
    return true;
  if (!ignoreCase)
    return false;
  var thisUpper = uppercaseChar(_this__u8e3s4);
  var otherUpper = uppercaseChar(other);
  var tmp;
  if (thisUpper === otherUpper) {
    tmp = true;
  } else {
    // Inline function 'kotlin.text.lowercaseChar' call
    // Inline function 'kotlin.text.lowercase' call
    // Inline function 'kotlin.js.asDynamic' call
    // Inline function 'kotlin.js.unsafeCast' call
    var tmp$ret$1 = toString(thisUpper).toLowerCase();
    var tmp_0 = charCodeAt(tmp$ret$1, 0);
    // Inline function 'kotlin.text.lowercaseChar' call
    // Inline function 'kotlin.text.lowercase' call
    // Inline function 'kotlin.js.asDynamic' call
    // Inline function 'kotlin.js.unsafeCast' call
    var tmp$ret$5 = toString(otherUpper).toLowerCase();
    tmp = tmp_0 === charCodeAt(tmp$ret$5, 0);
  }
  return tmp;
}
function toLongOrNull(_this__u8e3s4) {
  return toLongOrNull_0(_this__u8e3s4, 10);
}
function toIntOrNull(_this__u8e3s4) {
  return toIntOrNull_0(_this__u8e3s4, 10);
}
function toLongOrNull_0(_this__u8e3s4, radix) {
  checkRadix(radix);
  var length = _this__u8e3s4.length;
  if (length === 0)
    return null;
  var start;
  var isNegative;
  var limit;
  var firstChar = charCodeAt(_this__u8e3s4, 0);
  if (Char__compareTo_impl_ypi4mb(firstChar, _Char___init__impl__6a9atx(48)) < 0) {
    if (length === 1)
      return null;
    start = 1;
    if (firstChar === _Char___init__impl__6a9atx(45)) {
      isNegative = true;
      limit = new Long(0, -2147483648);
    } else if (firstChar === _Char___init__impl__6a9atx(43)) {
      isNegative = false;
      limit = new Long(1, -2147483648);
    } else
      return null;
  } else {
    start = 0;
    isNegative = false;
    limit = new Long(1, -2147483648);
  }
  // Inline function 'kotlin.Long.div' call
  var this_0 = new Long(1, -2147483648);
  var limitForMaxRadix = divide(this_0, fromInt(36));
  var limitBeforeMul = limitForMaxRadix;
  var result = new Long(0, 0);
  var inductionVariable = start;
  if (inductionVariable < length)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var digit = digitOf(charCodeAt(_this__u8e3s4, i), radix);
      if (digit < 0)
        return null;
      if (compare(result, limitBeforeMul) < 0) {
        if (equalsLong(limitBeforeMul, limitForMaxRadix)) {
          // Inline function 'kotlin.Long.div' call
          var this_1 = limit;
          limitBeforeMul = divide(this_1, fromInt(radix));
          if (compare(result, limitBeforeMul) < 0) {
            return null;
          }
        } else {
          return null;
        }
      }
      // Inline function 'kotlin.Long.times' call
      var this_2 = result;
      result = multiply(this_2, fromInt(radix));
      var tmp = result;
      // Inline function 'kotlin.Long.plus' call
      var this_3 = limit;
      var tmp$ret$3 = add(this_3, fromInt(digit));
      if (compare(tmp, tmp$ret$3) < 0)
        return null;
      // Inline function 'kotlin.Long.minus' call
      var this_4 = result;
      result = subtract(this_4, fromInt(digit));
    }
     while (inductionVariable < length);
  return isNegative ? result : negate(result);
}
function toIntOrNull_0(_this__u8e3s4, radix) {
  checkRadix(radix);
  var length = _this__u8e3s4.length;
  if (length === 0)
    return null;
  var start;
  var isNegative;
  var limit;
  var firstChar = charCodeAt(_this__u8e3s4, 0);
  if (Char__compareTo_impl_ypi4mb(firstChar, _Char___init__impl__6a9atx(48)) < 0) {
    if (length === 1)
      return null;
    start = 1;
    if (firstChar === _Char___init__impl__6a9atx(45)) {
      isNegative = true;
      limit = -2147483648;
    } else if (firstChar === _Char___init__impl__6a9atx(43)) {
      isNegative = false;
      limit = -2147483647;
    } else
      return null;
  } else {
    start = 0;
    isNegative = false;
    limit = -2147483647;
  }
  var limitForMaxRadix = -59652323;
  var limitBeforeMul = limitForMaxRadix;
  var result = 0;
  var inductionVariable = start;
  if (inductionVariable < length)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var digit = digitOf(charCodeAt(_this__u8e3s4, i), radix);
      if (digit < 0)
        return null;
      if (result < limitBeforeMul) {
        if (limitBeforeMul === limitForMaxRadix) {
          limitBeforeMul = limit / radix | 0;
          if (result < limitBeforeMul) {
            return null;
          }
        } else {
          return null;
        }
      }
      result = imul_0(result, radix);
      if (result < (limit + digit | 0))
        return null;
      result = result - digit | 0;
    }
     while (inductionVariable < length);
  return isNegative ? result : -result | 0;
}
function numberFormatError(input) {
  throw NumberFormatException_init_$Create$_0("Invalid number format: '" + input + "'");
}
function contains_1(_this__u8e3s4, other, ignoreCase) {
  ignoreCase = ignoreCase === VOID ? false : ignoreCase;
  var tmp;
  if (typeof other === 'string') {
    tmp = indexOf_1(_this__u8e3s4, other, VOID, ignoreCase) >= 0;
  } else {
    tmp = indexOf_2(_this__u8e3s4, other, 0, charSequenceLength(_this__u8e3s4), ignoreCase) >= 0;
  }
  return tmp;
}
function split(_this__u8e3s4, delimiters, ignoreCase, limit) {
  ignoreCase = ignoreCase === VOID ? false : ignoreCase;
  limit = limit === VOID ? 0 : limit;
  if (delimiters.length === 1) {
    return split_0(_this__u8e3s4, toString(delimiters[0]), ignoreCase, limit);
  }
  // Inline function 'kotlin.collections.map' call
  var this_0 = asIterable(rangesDelimitedBy(_this__u8e3s4, delimiters, VOID, ignoreCase, limit));
  // Inline function 'kotlin.collections.mapTo' call
  var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
  var _iterator__ex2g4s = this_0.j();
  while (_iterator__ex2g4s.k()) {
    var item = _iterator__ex2g4s.l();
    var tmp$ret$2 = substring_0(_this__u8e3s4, item);
    destination.i(tmp$ret$2);
  }
  return destination;
}
function padStart(_this__u8e3s4, length, padChar) {
  padChar = padChar === VOID ? _Char___init__impl__6a9atx(32) : padChar;
  return toString_1(padStart_0(isCharSequence(_this__u8e3s4) ? _this__u8e3s4 : THROW_CCE(), length, padChar));
}
function removeSuffix(_this__u8e3s4, suffix) {
  if (endsWith_0(_this__u8e3s4, suffix)) {
    return substring(_this__u8e3s4, 0, _this__u8e3s4.length - charSequenceLength(suffix) | 0);
  }
  return _this__u8e3s4;
}
function indexOf_1(_this__u8e3s4, string, startIndex, ignoreCase) {
  startIndex = startIndex === VOID ? 0 : startIndex;
  ignoreCase = ignoreCase === VOID ? false : ignoreCase;
  var tmp;
  var tmp_0;
  if (ignoreCase) {
    tmp_0 = true;
  } else {
    tmp_0 = !(typeof _this__u8e3s4 === 'string');
  }
  if (tmp_0) {
    tmp = indexOf_2(_this__u8e3s4, string, startIndex, charSequenceLength(_this__u8e3s4), ignoreCase);
  } else {
    // Inline function 'kotlin.text.nativeIndexOf' call
    // Inline function 'kotlin.js.asDynamic' call
    tmp = _this__u8e3s4.indexOf(string, startIndex);
  }
  return tmp;
}
function indexOf_2(_this__u8e3s4, other, startIndex, endIndex, ignoreCase, last) {
  last = last === VOID ? false : last;
  var indices = !last ? numberRangeToNumber(coerceAtLeast(startIndex, 0), coerceAtMost(endIndex, charSequenceLength(_this__u8e3s4))) : downTo(coerceAtMost(startIndex, get_lastIndex_5(_this__u8e3s4)), coerceAtLeast(endIndex, 0));
  var tmp;
  if (typeof _this__u8e3s4 === 'string') {
    tmp = typeof other === 'string';
  } else {
    tmp = false;
  }
  if (tmp) {
    var inductionVariable = indices.i8_1;
    var last_0 = indices.j8_1;
    var step = indices.k8_1;
    if (step > 0 && inductionVariable <= last_0 || (step < 0 && last_0 <= inductionVariable))
      do {
        var index = inductionVariable;
        inductionVariable = inductionVariable + step | 0;
        if (regionMatches(other, 0, _this__u8e3s4, index, other.length, ignoreCase))
          return index;
      }
       while (!(index === last_0));
  } else {
    var inductionVariable_0 = indices.i8_1;
    var last_1 = indices.j8_1;
    var step_0 = indices.k8_1;
    if (step_0 > 0 && inductionVariable_0 <= last_1 || (step_0 < 0 && last_1 <= inductionVariable_0))
      do {
        var index_0 = inductionVariable_0;
        inductionVariable_0 = inductionVariable_0 + step_0 | 0;
        if (regionMatchesImpl(other, 0, _this__u8e3s4, index_0, charSequenceLength(other), ignoreCase))
          return index_0;
      }
       while (!(index_0 === last_1));
  }
  return -1;
}
function isBlank(_this__u8e3s4) {
  var tmp$ret$0;
  $l$block: {
    // Inline function 'kotlin.text.all' call
    var inductionVariable = 0;
    while (inductionVariable < charSequenceLength(_this__u8e3s4)) {
      var element = charSequenceGet(_this__u8e3s4, inductionVariable);
      inductionVariable = inductionVariable + 1 | 0;
      if (!isWhitespace(element)) {
        tmp$ret$0 = false;
        break $l$block;
      }
    }
    tmp$ret$0 = true;
  }
  return tmp$ret$0;
}
function trim(_this__u8e3s4) {
  // Inline function 'kotlin.text.trim' call
  var startIndex = 0;
  var endIndex = charSequenceLength(_this__u8e3s4) - 1 | 0;
  var startFound = false;
  $l$loop: while (startIndex <= endIndex) {
    var index = !startFound ? startIndex : endIndex;
    var p0 = charSequenceGet(_this__u8e3s4, index);
    var match = isWhitespace(p0);
    if (!startFound) {
      if (!match)
        startFound = true;
      else
        startIndex = startIndex + 1 | 0;
    } else {
      if (!match)
        break $l$loop;
      else
        endIndex = endIndex - 1 | 0;
    }
  }
  return charSequenceSubSequence(_this__u8e3s4, startIndex, endIndex + 1 | 0);
}
function split_0(_this__u8e3s4, delimiter, ignoreCase, limit) {
  requireNonNegativeLimit(limit);
  var currentOffset = 0;
  var nextIndex = indexOf_1(_this__u8e3s4, delimiter, currentOffset, ignoreCase);
  if (nextIndex === -1 || limit === 1) {
    return listOf(toString_1(_this__u8e3s4));
  }
  var isLimited = limit > 0;
  var result = ArrayList_init_$Create$_0(isLimited ? coerceAtMost(limit, 10) : 10);
  $l$loop: do {
    var tmp2 = currentOffset;
    // Inline function 'kotlin.text.substring' call
    var endIndex = nextIndex;
    var tmp$ret$0 = toString_1(charSequenceSubSequence(_this__u8e3s4, tmp2, endIndex));
    result.i(tmp$ret$0);
    currentOffset = nextIndex + delimiter.length | 0;
    if (isLimited && result.m() === (limit - 1 | 0))
      break $l$loop;
    nextIndex = indexOf_1(_this__u8e3s4, delimiter, currentOffset, ignoreCase);
  }
   while (!(nextIndex === -1));
  var tmp2_0 = currentOffset;
  // Inline function 'kotlin.text.substring' call
  var endIndex_0 = charSequenceLength(_this__u8e3s4);
  var tmp$ret$1 = toString_1(charSequenceSubSequence(_this__u8e3s4, tmp2_0, endIndex_0));
  result.i(tmp$ret$1);
  return result;
}
function rangesDelimitedBy(_this__u8e3s4, delimiters, startIndex, ignoreCase, limit) {
  startIndex = startIndex === VOID ? 0 : startIndex;
  ignoreCase = ignoreCase === VOID ? false : ignoreCase;
  limit = limit === VOID ? 0 : limit;
  requireNonNegativeLimit(limit);
  return new DelimitedRangesSequence(_this__u8e3s4, startIndex, limit, rangesDelimitedBy$lambda(delimiters, ignoreCase));
}
function substring_0(_this__u8e3s4, range) {
  return toString_1(charSequenceSubSequence(_this__u8e3s4, range.g6(), range.h6() + 1 | 0));
}
function padStart_0(_this__u8e3s4, length, padChar) {
  padChar = padChar === VOID ? _Char___init__impl__6a9atx(32) : padChar;
  if (length < 0)
    throw IllegalArgumentException_init_$Create$_0('Desired length ' + length + ' is less than zero.');
  if (length <= charSequenceLength(_this__u8e3s4))
    return charSequenceSubSequence(_this__u8e3s4, 0, charSequenceLength(_this__u8e3s4));
  var sb = StringBuilder_init_$Create$(length);
  var inductionVariable = 1;
  var last = length - charSequenceLength(_this__u8e3s4) | 0;
  if (inductionVariable <= last)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      sb.b5(padChar);
    }
     while (!(i === last));
  sb.e(_this__u8e3s4);
  return sb;
}
function endsWith_0(_this__u8e3s4, suffix, ignoreCase) {
  ignoreCase = ignoreCase === VOID ? false : ignoreCase;
  var tmp;
  var tmp_0;
  if (!ignoreCase) {
    tmp_0 = typeof _this__u8e3s4 === 'string';
  } else {
    tmp_0 = false;
  }
  if (tmp_0) {
    tmp = typeof suffix === 'string';
  } else {
    tmp = false;
  }
  if (tmp)
    return endsWith(_this__u8e3s4, suffix);
  else {
    return regionMatchesImpl(_this__u8e3s4, charSequenceLength(_this__u8e3s4) - charSequenceLength(suffix) | 0, suffix, 0, charSequenceLength(suffix), ignoreCase);
  }
}
function get_lastIndex_5(_this__u8e3s4) {
  return charSequenceLength(_this__u8e3s4) - 1 | 0;
}
function regionMatchesImpl(_this__u8e3s4, thisOffset, other, otherOffset, length, ignoreCase) {
  if (otherOffset < 0 || thisOffset < 0 || thisOffset > (charSequenceLength(_this__u8e3s4) - length | 0) || otherOffset > (charSequenceLength(other) - length | 0)) {
    return false;
  }
  var inductionVariable = 0;
  if (inductionVariable < length)
    do {
      var index = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      if (!equals_0(charSequenceGet(_this__u8e3s4, thisOffset + index | 0), charSequenceGet(other, otherOffset + index | 0), ignoreCase))
        return false;
    }
     while (inductionVariable < length);
  return true;
}
function requireNonNegativeLimit(limit) {
  // Inline function 'kotlin.require' call
  if (!(limit >= 0)) {
    var message = 'Limit must be non-negative, but was ' + limit;
    throw IllegalArgumentException_init_$Create$_0(toString_1(message));
  }
  return Unit_instance;
}
function calcNext($this) {
  if ($this.y8_1 < 0) {
    $this.w8_1 = 0;
    $this.z8_1 = null;
  } else {
    var tmp;
    var tmp_0;
    if ($this.b9_1.e9_1 > 0) {
      $this.a9_1 = $this.a9_1 + 1 | 0;
      tmp_0 = $this.a9_1 >= $this.b9_1.e9_1;
    } else {
      tmp_0 = false;
    }
    if (tmp_0) {
      tmp = true;
    } else {
      tmp = $this.y8_1 > charSequenceLength($this.b9_1.c9_1);
    }
    if (tmp) {
      $this.z8_1 = numberRangeToNumber($this.x8_1, get_lastIndex_5($this.b9_1.c9_1));
      $this.y8_1 = -1;
    } else {
      var match = $this.b9_1.f9_1($this.b9_1.c9_1, $this.y8_1);
      if (match == null) {
        $this.z8_1 = numberRangeToNumber($this.x8_1, get_lastIndex_5($this.b9_1.c9_1));
        $this.y8_1 = -1;
      } else {
        var index = match.i9();
        var length = match.j9();
        $this.z8_1 = until($this.x8_1, index);
        $this.x8_1 = index + length | 0;
        $this.y8_1 = $this.x8_1 + (length === 0 ? 1 : 0) | 0;
      }
    }
    $this.w8_1 = 1;
  }
}
function DelimitedRangesSequence$iterator$1(this$0) {
  this.b9_1 = this$0;
  this.w8_1 = -1;
  this.x8_1 = coerceIn_1(this$0.d9_1, 0, charSequenceLength(this$0.c9_1));
  this.y8_1 = this.x8_1;
  this.z8_1 = null;
  this.a9_1 = 0;
}
protoOf(DelimitedRangesSequence$iterator$1).l = function () {
  if (this.w8_1 === -1) {
    calcNext(this);
  }
  if (this.w8_1 === 0)
    throw NoSuchElementException_init_$Create$();
  var tmp = this.z8_1;
  var result = tmp instanceof IntRange ? tmp : THROW_CCE();
  this.z8_1 = null;
  this.w8_1 = -1;
  return result;
};
protoOf(DelimitedRangesSequence$iterator$1).k = function () {
  if (this.w8_1 === -1) {
    calcNext(this);
  }
  return this.w8_1 === 1;
};
function DelimitedRangesSequence(input, startIndex, limit, getNextMatch) {
  this.c9_1 = input;
  this.d9_1 = startIndex;
  this.e9_1 = limit;
  this.f9_1 = getNextMatch;
}
protoOf(DelimitedRangesSequence).j = function () {
  return new DelimitedRangesSequence$iterator$1(this);
};
function indexOfAny(_this__u8e3s4, chars, startIndex, ignoreCase) {
  startIndex = startIndex === VOID ? 0 : startIndex;
  ignoreCase = ignoreCase === VOID ? false : ignoreCase;
  var tmp;
  if (!ignoreCase && chars.length === 1) {
    tmp = typeof _this__u8e3s4 === 'string';
  } else {
    tmp = false;
  }
  if (tmp) {
    var char = single(chars);
    // Inline function 'kotlin.text.nativeIndexOf' call
    // Inline function 'kotlin.text.nativeIndexOf' call
    var str = toString(char);
    // Inline function 'kotlin.js.asDynamic' call
    return _this__u8e3s4.indexOf(str, startIndex);
  }
  var inductionVariable = coerceAtLeast(startIndex, 0);
  var last = get_lastIndex_5(_this__u8e3s4);
  if (inductionVariable <= last)
    do {
      var index = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var charAtIndex = charSequenceGet(_this__u8e3s4, index);
      var tmp$ret$3;
      $l$block: {
        // Inline function 'kotlin.collections.any' call
        var inductionVariable_0 = 0;
        var last_0 = chars.length;
        while (inductionVariable_0 < last_0) {
          var element = chars[inductionVariable_0];
          inductionVariable_0 = inductionVariable_0 + 1 | 0;
          if (equals_0(element, charAtIndex, ignoreCase)) {
            tmp$ret$3 = true;
            break $l$block;
          }
        }
        tmp$ret$3 = false;
      }
      if (tmp$ret$3)
        return index;
    }
     while (!(index === last));
  return -1;
}
function contains_2(_this__u8e3s4, char, ignoreCase) {
  ignoreCase = ignoreCase === VOID ? false : ignoreCase;
  return indexOf_3(_this__u8e3s4, char, VOID, ignoreCase) >= 0;
}
function indexOf_3(_this__u8e3s4, char, startIndex, ignoreCase) {
  startIndex = startIndex === VOID ? 0 : startIndex;
  ignoreCase = ignoreCase === VOID ? false : ignoreCase;
  var tmp;
  var tmp_0;
  if (ignoreCase) {
    tmp_0 = true;
  } else {
    tmp_0 = !(typeof _this__u8e3s4 === 'string');
  }
  if (tmp_0) {
    // Inline function 'kotlin.charArrayOf' call
    var tmp$ret$0 = charArrayOf([char]);
    tmp = indexOfAny(_this__u8e3s4, tmp$ret$0, startIndex, ignoreCase);
  } else {
    // Inline function 'kotlin.text.nativeIndexOf' call
    // Inline function 'kotlin.text.nativeIndexOf' call
    var str = toString(char);
    // Inline function 'kotlin.js.asDynamic' call
    tmp = _this__u8e3s4.indexOf(str, startIndex);
  }
  return tmp;
}
function rangesDelimitedBy$lambda($delimiters, $ignoreCase) {
  return function ($this$DelimitedRangesSequence, currentIndex) {
    // Inline function 'kotlin.let' call
    var it = indexOfAny($this$DelimitedRangesSequence, $delimiters, currentIndex, $ignoreCase);
    return it < 0 ? null : to(it, 1);
  };
}
function MatchNamedGroupCollection() {
}
function Pair(first, second) {
  this.g9_1 = first;
  this.h9_1 = second;
}
protoOf(Pair).toString = function () {
  return '(' + toString_0(this.g9_1) + ', ' + toString_0(this.h9_1) + ')';
};
protoOf(Pair).i9 = function () {
  return this.g9_1;
};
protoOf(Pair).j9 = function () {
  return this.h9_1;
};
protoOf(Pair).hashCode = function () {
  var result = this.g9_1 == null ? 0 : hashCode_0(this.g9_1);
  result = imul_0(result, 31) + (this.h9_1 == null ? 0 : hashCode_0(this.h9_1)) | 0;
  return result;
};
protoOf(Pair).equals = function (other) {
  if (this === other)
    return true;
  if (!(other instanceof Pair))
    return false;
  if (!equals(this.g9_1, other.g9_1))
    return false;
  if (!equals(this.h9_1, other.h9_1))
    return false;
  return true;
};
function to(_this__u8e3s4, that) {
  return new Pair(_this__u8e3s4, that);
}
function BuildUpModel() {
  BuildUpModel_instance = this;
  this.k9_1 = listOf_0(['posSub', 'posFull', 'jump', 'airRise', 'presRise', 'noiseRise', 'centRise', 'snareRatio', 'subDelta', 'airPos', 'presPos', 'level', 'posSub_d2', 'posFull_d2', 'jump_d2', 'airRise_d2', 'presRise_d2', 'noiseRise_d2', 'centRise_d2', 'snareRatio_d2', 'subDelta_d2', 'airPos_d2', 'presPos_d2', 'level_d2', 'posSub_d4', 'posFull_d4', 'jump_d4', 'airRise_d4', 'presRise_d4', 'noiseRise_d4', 'centRise_d4', 'snareRatio_d4', 'subDelta_d4', 'airPos_d4', 'presPos_d4', 'level_d4', 'posSub_d8', 'posFull_d8', 'jump_d8', 'airRise_d8', 'presRise_d8', 'noiseRise_d8', 'centRise_d8', 'snareRatio_d8', 'subDelta_d8', 'airPos_d8', 'presPos_d8', 'level_d8']);
  var tmp = this;
  // Inline function 'kotlin.floatArrayOf' call
  tmp.l9_1 = new Float32Array([0.604989, 0.369052, -0.02255, 0.003546, 0.001263, -0.007736, -0.004343, 0.452479, -0.002574, 0.514553, 0.625993, 0.518606, -0.003532, -0.002178, -0.001745, -0.001503, -0.002013, -7.04E-4, -5.58E-4, -0.002329, 3.96E-4, 6.61E-4, 7.94E-4, -6.78E-4, -0.006615, -0.004224, -0.002577, -0.002605, -0.003841, -0.001394, -2.47E-4, -0.005382, 0.002192, 0.00123, 0.001718, -0.001286, -0.016774, -0.011043, -0.004556, -0.005963, -0.00815, -0.004558, -0.001358, -0.011245, 0.004781, 0.001807, 0.003624, -0.002904]);
  var tmp_0 = this;
  // Inline function 'kotlin.floatArrayOf' call
  tmp_0.m9_1 = new Float32Array([0.394031, 0.357661, 0.302211, 0.36988, 0.258595, 0.27917, 0.300725, 0.617616, 0.335287, 0.385349, 0.378248, 0.192611, 0.319914, 0.292111, 0.392444, 0.516163, 0.347128, 0.329272, 0.37019, 0.659531, 0.425802, 0.346967, 0.253352, 0.140057, 0.402007, 0.35692, 0.470245, 0.596473, 0.396527, 0.413966, 0.479737, 0.888308, 0.518502, 0.396295, 0.29835, 0.159635, 0.485649, 0.421951, 0.445867, 0.520429, 0.375824, 0.397813, 0.435999, 0.805177, 0.498481, 0.428594, 0.356629, 0.185601]);
  var tmp_1 = this;
  // Inline function 'kotlin.floatArrayOf' call
  tmp_1.n9_1 = new Float32Array([-0.826653, 0.008891, -0.060809, -0.085557, -0.157477, 0.070622, 0.072187, -0.019927, -0.006541, 0.304405, 0.964466, 0.004674, 0.14275, 0.058845, 0.039833, 0.017909, 0.093826, 0.013872, -0.078482, 0.040577, 0.019899, -0.092206, -0.059928, 0.04055, 0.094969, 0.053813, -0.011901, 0.023786, -0.033167, -0.024431, -0.114357, -0.021872, -0.013206, -0.045642, -0.15108, 0.049685, 0.085348, 0.057163, -0.1171, -0.019614, -0.137129, 0.045559, -0.056692, 0.179557, 0.043623, -0.00339, -0.183923, 0.18365]);
  this.o9_1 = -0.656804;
}
protoOf(BuildUpModel).p9 = function (x, i) {
  return this.n9_1[i] * (x[i] - this.l9_1[i]) / this.m9_1[i];
};
protoOf(BuildUpModel).q9 = function () {
  return -0.656804;
};
protoOf(BuildUpModel).m = function () {
  return this.n9_1.length;
};
protoOf(BuildUpModel).r9 = function (i) {
  return this.n9_1[i];
};
protoOf(BuildUpModel).s9 = function (i) {
  return this.l9_1[i];
};
protoOf(BuildUpModel).t9 = function (i) {
  return this.m9_1[i];
};
protoOf(BuildUpModel).u9 = function (x) {
  var z = -0.656804;
  var inductionVariable = 0;
  var last = this.n9_1.length - 1 | 0;
  if (inductionVariable <= last)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      z = z + this.n9_1[i] * (x[i] - this.l9_1[i]) / this.m9_1[i];
    }
     while (inductionVariable <= last);
  // Inline function 'kotlin.math.exp' call
  var x_0 = -z;
  return 1.0 / (1.0 + Math.exp(x_0));
};
var BuildUpModel_instance;
function BuildUpModel_getInstance() {
  if (BuildUpModel_instance == null)
    new BuildUpModel();
  return BuildUpModel_instance;
}
var static_init_called_0;
function static_init_0() {
  if (static_init_called_0)
    return Unit_instance;
  static_init_called_0 = true;
  Phase_HIDDEN_instance = new Phase('HIDDEN', 0);
  Phase_ENTER_instance = new Phase('ENTER', 1);
  Phase_DANCE_instance = new Phase('DANCE', 2);
  Phase_EXIT_instance = new Phase('EXIT', 3);
}
var Phase_HIDDEN_instance;
var Phase_ENTER_instance;
var Phase_DANCE_instance;
var Phase_EXIT_instance;
function Phase(name, ordinal) {
  Enum.call(this, name, ordinal);
}
function start_0($this, next, now) {
  $this.v9_1 = next;
  $this.w9_1 = now;
}
function Companion_10() {
  Companion_instance_10 = this;
  this.ca_1 = new Long(1200, 0);
}
protoOf(Companion_10).da = function (t) {
  // Inline function 'kotlin.math.pow' call
  var this_0 = 1.0 - t;
  return 1.0 - Math.pow(this_0, 3);
};
var Companion_instance_10;
function Companion_getInstance_10() {
  if (Companion_instance_10 == null)
    new Companion_10();
  return Companion_instance_10;
}
function Phase_HIDDEN_getInstance() {
  static_init_0();
  return Phase_HIDDEN_instance;
}
function Phase_ENTER_getInstance() {
  static_init_0();
  return Phase_ENTER_instance;
}
function Phase_DANCE_getInstance() {
  static_init_0();
  return Phase_DANCE_instance;
}
function Phase_EXIT_getInstance() {
  static_init_0();
  return Phase_EXIT_instance;
}
function DancerDirector(firstWaitMs) {
  Companion_getInstance_10();
  firstWaitMs = firstWaitMs === VOID ? Default_getInstance().y7(new Long(30000, 0), new Long(45000, 0)) : firstWaitMs;
  this.v9_1 = Phase_HIDDEN_getInstance();
  this.w9_1 = new Long(0, 0);
  this.x9_1 = new Long(0, 0);
  this.y9_1 = new Long(0, 0);
  this.z9_1 = firstWaitMs;
  this.aa_1 = new Long(8000, 0);
  this.ba_1 = 1;
}
protoOf(DancerDirector).ea = function (now, playing, heavy) {
  var dt = equalsLong(this.x9_1, new Long(0, 0)) ? new Long(0, 0) : coerceIn(subtract(now, this.x9_1), new Long(0, 0), new Long(500, 0));
  this.x9_1 = now;
  switch (this.v9_1.e1_1) {
    case 0:
      if (playing)
        this.y9_1 = add(this.y9_1, dt);
      var dropShortcut = heavy > 0.6 && compare(this.y9_1, new Long(20000, 0)) > 0;
      if (playing && (compare(this.y9_1, this.z9_1) >= 0 || dropShortcut)) {
        this.ba_1 = Default_getInstance().z7() ? 1 : -1;
        start_0(this, Phase_ENTER_getInstance(), now);
      }

      break;
    case 1:
      if (compare(subtract(now, this.w9_1), new Long(1200, 0)) >= 0) {
        start_0(this, Phase_DANCE_getInstance(), now);
      }

      break;
    case 2:
      if (!playing || compare(subtract(now, this.w9_1), this.aa_1) >= 0) {
        start_0(this, Phase_EXIT_getInstance(), now);
      }

      break;
    case 3:
      if (compare(subtract(now, this.w9_1), new Long(1200, 0)) >= 0) {
        this.y9_1 = new Long(0, 0);
        this.z9_1 = add(new Long(60000, 0), Default_getInstance().x7(new Long(60000, 0)));
        start_0(this, Phase_HIDDEN_getInstance(), now);
      }

      break;
    default:
      noWhenBranchMatchedException();
      break;
  }
  var p = coerceIn_0(toNumber(subtract(now, this.w9_1)) / toNumber(new Long(1200, 0)), 0.0, 1.0);
  var tmp;
  switch (this.v9_1.e1_1) {
    case 0:
      tmp = 0.0;
      break;
    case 1:
      tmp = Companion_getInstance_10().da(p);
      break;
    case 2:
      tmp = 1.0;
      break;
    case 3:
      tmp = 1.0 - Companion_getInstance_10().da(p);
      break;
    default:
      noWhenBranchMatchedException();
      break;
  }
  return tmp;
};
function displayBandHz(band) {
  var tmp0 = 10000.0 / 40.0;
  // Inline function 'kotlin.math.pow' call
  var x = band / 95;
  return 40.0 * Math.pow(tmp0, x);
}
function displayBandAt(hz) {
  // Inline function 'kotlin.math.ln' call
  var x = hz / 40.0;
  var tmp = 95 * Math.log(x);
  // Inline function 'kotlin.math.ln' call
  var x_0 = 10000.0 / 40.0;
  var tmp$ret$1 = Math.log(x_0);
  return coerceIn_0(tmp / tmp$ret$1, 0.0, 95);
}
function magnitude($this, fft, bin, lastBin) {
  var tmp;
  if (1 <= bin ? bin <= lastBin : false) {
    var tmp0 = fft[imul_0(bin, 2)];
    // Inline function 'kotlin.math.hypot' call
    var y = fft[imul_0(bin, 2) + 1 | 0];
    tmp = hypot(tmp0, y);
  } else {
    tmp = 0.0;
  }
  return tmp;
}
function layout($this, sampleRate, size) {
  $this.la_1 = sampleRate;
  $this.ma_1 = size;
  var binHz = sampleRate / size;
  var lastBin = (size / 2 | 0) - 1 | 0;
  var tmp0 = 10000.0 / 40.0;
  // Inline function 'kotlin.math.pow' call
  var x = 0.5 / 95;
  var halfWidth = Math.pow(tmp0, x);
  var inductionVariable = 0;
  if (inductionVariable < 96)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var hz = displayBandHz(i);
      $this.ha_1[i] = hz / binHz;
      // Inline function 'kotlin.math.ceil' call
      var x_0 = hz / halfWidth / binHz;
      var tmp$ret$1 = Math.ceil(x_0);
      // Inline function 'kotlin.math.max' call
      var b = numberToInt(tmp$ret$1);
      var tmp$ret$2 = Math.max(1, b);
      $this.ia_1[i] = tmp$ret$2;
      // Inline function 'kotlin.math.floor' call
      var x_1 = hz * halfWidth / binHz;
      var tmp$ret$3 = Math.floor(x_1);
      // Inline function 'kotlin.math.min' call
      var b_0 = numberToInt(tmp$ret$3);
      var tmp$ret$4 = Math.min(lastBin, b_0);
      $this.ja_1[i] = tmp$ret$4;
      $this.ka_1[i] = hz < sampleRate / 2.0;
    }
     while (inductionVariable < 96);
}
function DisplaySpectrum() {
  this.fa_1 = new Float32Array(96);
  this.ga_1 = 0;
  this.ha_1 = new Float32Array(96);
  this.ia_1 = new Int32Array(96);
  this.ja_1 = new Int32Array(96);
  this.ka_1 = booleanArray(96);
  this.la_1 = 0;
  this.ma_1 = 0;
}
protoOf(DisplaySpectrum).na = function () {
  fill_0(this.fa_1, 0.0);
  this.ga_1 = this.ga_1 + 1 | 0;
};
protoOf(DisplaySpectrum).oa = function (fft, sampleRate) {
  if (sampleRate <= 0 || fft.length < 4)
    return Unit_instance;
  if (!(sampleRate === this.la_1) || !(fft.length === this.ma_1)) {
    layout(this, sampleRate, fft.length);
  }
  var lastBin = (fft.length / 2 | 0) - 1 | 0;
  var inductionVariable = 0;
  if (inductionVariable < 96)
    $l$loop: do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      if (!this.ka_1[i]) {
        this.fa_1[i] = 0.0;
        continue $l$loop;
      }
      var lower = numberToInt(this.ha_1[i]);
      var fraction = this.ha_1[i] - lower;
      var value = magnitude(this, fft, lower, lastBin) * (1.0 - fraction) + magnitude(this, fft, lower + 1 | 0, lastBin) * fraction;
      var inductionVariable_0 = this.ia_1[i];
      var last = this.ja_1[i];
      if (inductionVariable_0 <= last)
        do {
          var bin = inductionVariable_0;
          inductionVariable_0 = inductionVariable_0 + 1 | 0;
          var tmp0 = value;
          // Inline function 'kotlin.math.max' call
          var b = magnitude(this, fft, bin, lastBin);
          value = Math.max(tmp0, b);
        }
         while (!(bin === last));
      this.fa_1[i] = value;
    }
     while (inductionVariable < 96);
  this.ga_1 = this.ga_1 + 1 | 0;
};
function BeatClock() {
  this.pa_1 = -1.0;
  this.qa_1 = new Long(0, 0);
  this.ra_1 = false;
}
protoOf(BeatClock).na = function () {
  this.pa_1 = -1.0;
  this.qa_1 = new Long(0, 0);
  this.ra_1 = false;
};
protoOf(BeatClock).sa = function (f, now, leadMs, halfTime, decayMs) {
  var beatP = f.pb_1;
  this.ra_1 = (f.qb_1 >= 3 && beatP > 0.0 && compare(f.ob_1, new Long(0, 0)) > 0 && toNumber(subtract(now, f.ob_1)) < beatP * 1.6);
  if (!this.ra_1) {
    this.pa_1 = -1.0;
    return null;
  }
  var p = halfTime ? beatP * 2.0 : beatP;
  var anchor = halfTime ? subtract(f.ob_1, multiply(numberToLong(f.nb_1 % 2 | 0), numberToLong(beatP))) : f.ob_1;
  // Inline function 'kotlin.Long.plus' call
  var since = ((toNumber(now) + leadMs - toNumber(anchor)) % p + p) % p;
  if (this.pa_1 >= 0.0 && since < this.pa_1 && toNumber(subtract(now, this.qa_1)) > p * 0.6)
    this.qa_1 = now;
  this.pa_1 = since;
  // Inline function 'kotlin.Long.div' call
  var this_0 = negate(subtract(now, this.qa_1));
  // Inline function 'kotlin.math.exp' call
  var x = toNumber(this_0) / decayMs;
  return Math.exp(x);
};
protoOf(BeatClock).yb = function (f, now, leadMs, halfTime, decayMs, $super) {
  leadMs = leadMs === VOID ? 70.0 : leadMs;
  halfTime = halfTime === VOID ? false : halfTime;
  decayMs = decayMs === VOID ? 85.0 : decayMs;
  return $super === VOID ? this.sa(f, now, leadMs, halfTime, decayMs) : $super.sa.call(this, f, now, leadMs, halfTime, decayMs);
};
function FlashBudget() {
  this.zb_1 = longArray(3);
}
protoOf(FlashBudget).ac = function (now) {
  var tmp0 = this.zb_1;
  var tmp$ret$0;
  $l$block: {
    // Inline function 'kotlin.collections.any' call
    var inductionVariable = 0;
    var last = tmp0.length;
    while (inductionVariable < last) {
      var element = tmp0[inductionVariable];
      inductionVariable = inductionVariable + 1 | 0;
      if (compare(subtract(now, element), new Long(250, 0)) < 0) {
        tmp$ret$0 = true;
        break $l$block;
      }
    }
    tmp$ret$0 = false;
  }
  if (tmp$ret$0)
    return false;
  var tmp0_0 = get_indices_0(this.zb_1);
  var tmp$ret$2;
  $l$block_0: {
    // Inline function 'kotlin.collections.minBy' call
    var iterator = tmp0_0.j();
    if (!iterator.k())
      throw NoSuchElementException_init_$Create$();
    var minElem = iterator.l();
    if (!iterator.k()) {
      tmp$ret$2 = minElem;
      break $l$block_0;
    }
    var it = minElem;
    var minValue = this.zb_1[it];
    do {
      var e = iterator.l();
      var v = this.zb_1[e];
      if (compareTo(minValue, v) > 0) {
        minElem = e;
        minValue = v;
      }
    }
     while (iterator.k());
    tmp$ret$2 = minElem;
  }
  var oldest = tmp$ret$2;
  if (compare(subtract(now, this.zb_1[oldest]), new Long(1000, 0)) < 0)
    return false;
  this.zb_1[oldest] = now;
  return true;
};
protoOf(FlashBudget).bc = function (now) {
  // Inline function 'kotlin.collections.count' call
  var count = 0;
  var indexedObject = this.zb_1;
  var inductionVariable = 0;
  var last = indexedObject.length;
  while (inductionVariable < last) {
    var element = indexedObject[inductionVariable];
    inductionVariable = inductionVariable + 1 | 0;
    if (compare(element, new Long(0, 0)) > 0 && compare(subtract(now, element), new Long(1000, 0)) < 0) {
      count = count + 1 | 0;
    }
  }
  return count;
};
function get_CALM_LOCK() {
  _init_properties_GenreDetector_kt__z0odbr();
  return CALM_LOCK;
}
var CALM_LOCK;
var static_init_called_1;
function static_init_1() {
  if (static_init_called_1)
    return Unit_instance;
  static_init_called_1 = true;
  Genre_HARDSTYLE_instance = new Genre('HARDSTYLE', 0, 'HARDSTYLE');
  Genre_RAP_instance = new Genre('RAP', 1, 'RAP');
  Genre_ROCK_instance = new Genre('ROCK', 2, 'ROCK');
  Genre_EDM_instance = new Genre('EDM', 3, 'EDM');
  Genre_STANDARD_instance = new Genre('STANDARD', 4, 'ROLIG');
  Genre_POP_instance = new Genre('POP', 5, 'POP');
  Genre_REGGAE_instance = new Genre('REGGAE', 6, 'REGGAE');
  Genre_REGGAETON_instance = new Genre('REGGAETON', 7, 'REGGAETON');
}
var Genre_HARDSTYLE_instance;
var Genre_RAP_instance;
var Genre_ROCK_instance;
var Genre_EDM_instance;
var Genre_STANDARD_instance;
var Genre_POP_instance;
var Genre_REGGAE_instance;
var Genre_REGGAETON_instance;
function values() {
  static_init_1();
  return [Genre_HARDSTYLE_getInstance(), Genre_RAP_getInstance(), Genre_ROCK_getInstance(), Genre_EDM_getInstance(), Genre_STANDARD_getInstance(), Genre_POP_getInstance(), Genre_REGGAE_getInstance(), Genre_REGGAETON_getInstance()];
}
function get_entries() {
  static_init_1();
  if ($ENTRIES == null)
    $ENTRIES = enumEntries(values());
  return $ENTRIES;
}
var $ENTRIES;
function Genre(name, ordinal, label) {
  Enum.call(this, name, ordinal);
  this.ec_1 = label;
}
function PartyProfile(spike, particles, shake, strobe, density, softness) {
  density = density === VOID ? 1.0 : density;
  softness = softness === VOID ? 1.0 : softness;
  this.fc_1 = spike;
  this.gc_1 = particles;
  this.hc_1 = shake;
  this.ic_1 = strobe;
  this.jc_1 = density;
  this.kc_1 = softness;
}
protoOf(PartyProfile).toString = function () {
  return 'PartyProfile(spike=' + this.fc_1 + ', particles=' + this.gc_1 + ', shake=' + this.hc_1 + ', strobe=' + this.ic_1 + ', density=' + this.jc_1 + ', softness=' + this.kc_1 + ')';
};
protoOf(PartyProfile).hashCode = function () {
  var result = getNumberHashCode(this.fc_1);
  result = imul_0(result, 31) + getNumberHashCode(this.gc_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.hc_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.ic_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.jc_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.kc_1) | 0;
  return result;
};
protoOf(PartyProfile).equals = function (other) {
  if (this === other)
    return true;
  if (!(other instanceof PartyProfile))
    return false;
  if (!equals(this.fc_1, other.fc_1))
    return false;
  if (!equals(this.gc_1, other.gc_1))
    return false;
  if (!equals(this.hc_1, other.hc_1))
    return false;
  if (!equals(this.ic_1, other.ic_1))
    return false;
  if (!equals(this.jc_1, other.jc_1))
    return false;
  if (!equals(this.kc_1, other.kc_1))
    return false;
  return true;
};
function profile(_this__u8e3s4) {
  _init_properties_GenreDetector_kt__z0odbr();
  var tmp;
  switch (_this__u8e3s4.e1_1) {
    case 0:
      tmp = new PartyProfile(1.15, 1.15, 1.35, 1.0);
      break;
    case 1:
      tmp = new PartyProfile(0.75, 0.35, 0.35, 0.0, 0.35, 2.4);
      break;
    case 2:
      tmp = new PartyProfile(1.0, 1.0, 1.0, 0.8);
      break;
    case 3:
      tmp = new PartyProfile(1.0, 1.0, 0.8, 0.9);
      break;
    case 4:
      tmp = new PartyProfile(0.6, 0.7, 0.0, 0.0);
      break;
    case 5:
    case 6:
    case 7:
      tmp = new PartyProfile(0.65, 0.6, 0.0, 0.0, 0.6, 1.6);
      break;
    default:
      noWhenBranchMatchedException();
      break;
  }
  return tmp;
}
function shape(_this__u8e3s4, f) {
  _init_properties_GenreDetector_kt__z0odbr();
  var tmp;
  switch (_this__u8e3s4.e1_1) {
    case 0:
      tmp = f;
      break;
    case 1:
      var strong = coerceIn_0((f.ta_1 - 0.6) / 0.3, 0.0, 1.0) * coerceAtMost_0(0.5 + f.gb_1, 1.0);
      var tmp1_kick = f.ua_1 * strong;
      var tmp2_heavy = strong * strong * 0.6;
      var tmp3_bass = f.ta_1 * 0.9;
      var tmp4_grit = f.gb_1 > 0.55 && strong > 0.6 ? 1.0 : 0.0;
      tmp = f.lc(tmp3_bass, tmp1_kick, VOID, VOID, VOID, VOID, VOID, VOID, tmp2_heavy, tmp4_grit);
      break;
    case 2:
      var tmp0 = f.eb_1;
      // Inline function 'kotlin.math.max' call

      var b = f.ua_1 * 0.6;
      var tmp5_kick = Math.max(tmp0, b);
      var tmp6_heavy = coerceAtMost_0(f.eb_1 * 0.6 + f.cb_1 * 0.4, 1.0);
      var tmp0_0 = f.ta_1 * 0.7;
      // Inline function 'kotlin.math.max' call

      var b_0 = f.eb_1;
      var tmp7_bass = Math.max(tmp0_0, b_0);
      var tmp8_grit = f.eb_1 > 0.7 ? 1.0 : 0.0;
      tmp = f.lc(tmp7_bass, tmp5_kick, VOID, VOID, VOID, VOID, VOID, VOID, tmp6_heavy, tmp8_grit);
      break;
    case 3:
      var tmp0_1 = f.bb_1;
      // Inline function 'kotlin.math.max' call

      var b_1 = f.wa_1 * 0.6 * f.ua_1;
      var tmp$ret$2 = Math.max(tmp0_1, b_1);
      tmp = f.lc(VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, tmp$ret$2, f.bb_1 > 0.3 ? 1.0 : 0.0);
      break;
    case 4:
      var tmp9_kick = f.ua_1 * 0.5;
      tmp = f.lc(VOID, tmp9_kick, VOID, VOID, VOID, VOID, VOID, VOID, 0.0, 0.0);
      break;
    case 5:
    case 6:
    case 7:
      var tmp10_kick = f.ua_1 * 0.6;
      tmp = f.lc(VOID, tmp10_kick, VOID, VOID, VOID, VOID, VOID, VOID, 0.0, 0.0);
      break;
    default:
      noWhenBranchMatchedException();
      break;
  }
  return tmp;
}
function blendFrames(a, b, t) {
  _init_properties_GenreDetector_kt__z0odbr();
  return b.lc(blendFrames$l(t, a.ta_1, b.ta_1), blendFrames$l(t, a.ua_1, b.ua_1), VOID, VOID, VOID, VOID, VOID, VOID, blendFrames$l(t, a.bb_1, b.bb_1), blendFrames$l(t, a.cb_1, b.cb_1));
}
function vibeTarget(_this__u8e3s4) {
  _init_properties_GenreDetector_kt__z0odbr();
  var tmp;
  switch (_this__u8e3s4.e1_1) {
    case 4:
      tmp = 0.0;
      break;
    case 5:
    case 6:
    case 7:
      tmp = 0.1;
      break;
    case 1:
      tmp = 0.25;
      break;
    case 3:
      tmp = 0.5;
      break;
    case 0:
    case 2:
      tmp = 1.0;
      break;
    default:
      noWhenBranchMatchedException();
      break;
  }
  return tmp;
}
function hardWeight(v) {
  _init_properties_GenreDetector_kt__z0odbr();
  return coerceIn_0((v - 0.5) / 0.5, 0.0, 1.0);
}
function structureWeight(v) {
  _init_properties_GenreDetector_kt__z0odbr();
  return coerceIn_0((v - 0.25) / 0.25, 0.0, 1.0);
}
function lerpF(a, b, t) {
  _init_properties_GenreDetector_kt__z0odbr();
  return a + (b - a) * t;
}
function lerpProfile(a, b, t) {
  _init_properties_GenreDetector_kt__z0odbr();
  return new PartyProfile(lerpF(a.fc_1, b.fc_1, t), lerpF(a.gc_1, b.gc_1, t), lerpF(a.hc_1, b.hc_1, t), lerpF(a.ic_1, b.ic_1, t), lerpF(a.jc_1, b.jc_1, t), lerpF(a.kc_1, b.kc_1, t));
}
function hardFusion(f, rockness) {
  _init_properties_GenreDetector_kt__z0odbr();
  var rock = shape(Genre_ROCK_getInstance(), f);
  var edm = shape(Genre_EDM_getInstance(), f);
  var tmp0 = f.ua_1;
  // Inline function 'kotlin.math.max' call
  var b = rock.ua_1;
  var tmp0_kick = Math.max(tmp0, b);
  var tmp0_0 = f.bb_1;
  var tmp2 = rock.bb_1;
  // Inline function 'kotlin.comparisons.maxOf' call
  var c = edm.bb_1;
  var tmp1_heavy = Math.max(tmp0_0, tmp2, c);
  var tmp0_1 = f.ta_1;
  // Inline function 'kotlin.math.max' call
  var b_0 = rock.ta_1;
  var tmp2_bass = Math.max(tmp0_1, b_0);
  var tmp0_2 = f.cb_1;
  var tmp2_0 = rock.cb_1;
  // Inline function 'kotlin.comparisons.maxOf' call
  var c_0 = edm.cb_1;
  var tmp3_grit = Math.max(tmp0_2, tmp2_0, c_0);
  return f.lc(tmp2_bass, tmp0_kick, VOID, VOID, VOID, VOID, VOID, VOID, tmp1_heavy, tmp3_grit);
}
function vibeShape(f, v, rockness) {
  _init_properties_GenreDetector_kt__z0odbr();
  var tmp;
  if (v <= 0.25) {
    tmp = blendFrames(shape(Genre_STANDARD_getInstance(), f), shape(Genre_RAP_getInstance(), f), v / 0.25);
  } else if (v <= 0.5) {
    tmp = blendFrames(shape(Genre_RAP_getInstance(), f), shape(Genre_EDM_getInstance(), f), (v - 0.25) / 0.25);
  } else {
    var h = hardWeight(v);
    var fused = hardFusion(f, rockness);
    var scaled = fused.lc(VOID, fused.ua_1 * (0.7 + 0.3 * h), VOID, VOID, VOID, VOID, VOID, VOID, fused.bb_1 * (0.6 + 0.4 * h), fused.cb_1 * (0.8 + 0.2 * h));
    tmp = blendFrames(shape(Genre_EDM_getInstance(), f), scaled, coerceIn_0((v - 0.5) / 0.15, 0.0, 1.0));
  }
  return tmp;
}
function vibeProfile(v, rockness) {
  _init_properties_GenreDetector_kt__z0odbr();
  var hs = profile(Genre_HARDSTYLE_getInstance());
  var rk = profile(Genre_ROCK_getInstance());
  var tmp0 = hs.fc_1;
  // Inline function 'kotlin.math.max' call
  var b = rk.fc_1;
  var tmp = Math.max(tmp0, b);
  var tmp0_0 = hs.gc_1;
  // Inline function 'kotlin.math.max' call
  var b_0 = rk.gc_1;
  var tmp_0 = Math.max(tmp0_0, b_0);
  var tmp0_1 = hs.hc_1;
  // Inline function 'kotlin.math.max' call
  var b_1 = rk.hc_1;
  var tmp_1 = Math.max(tmp0_1, b_1);
  var tmp0_2 = hs.ic_1;
  // Inline function 'kotlin.math.max' call
  var b_2 = rk.ic_1;
  var tmp$ret$3 = Math.max(tmp0_2, b_2);
  var hard = new PartyProfile(tmp, tmp_0, tmp_1, tmp$ret$3);
  return v <= 0.25 ? lerpProfile(profile(Genre_STANDARD_getInstance()), profile(Genre_RAP_getInstance()), v / 0.25) : v <= 0.5 ? lerpProfile(profile(Genre_RAP_getInstance()), profile(Genre_EDM_getInstance()), (v - 0.25) / 0.25) : lerpProfile(profile(Genre_EDM_getInstance()), hard, hardWeight(v));
}
function genreFromApple(name) {
  _init_properties_GenreDetector_kt__z0odbr();
  var tmp;
  if (name == null) {
    tmp = null;
  } else {
    // Inline function 'kotlin.text.lowercase' call
    // Inline function 'kotlin.js.asDynamic' call
    tmp = name.toLowerCase();
  }
  var tmp1_elvis_lhs = tmp;
  var tmp_0;
  if (tmp1_elvis_lhs == null) {
    return null;
  } else {
    tmp_0 = tmp1_elvis_lhs;
  }
  var g = tmp_0;
  return contains_1(g, 'hardstyle') || contains_1(g, 'hardcore') || contains_1(g, 'hard dance') ? Genre_HARDSTYLE_getInstance() : contains_1(g, 'reggaeton') || contains_1(g, 'urbano') || contains_1(g, 'latin urban') || contains_1(g, 'dembow') ? Genre_REGGAETON_getInstance() : contains_1(g, 'reggae') || contains_1(g, 'dancehall') || g === 'ska' || g === 'dub' ? Genre_REGGAE_getInstance() : contains_1(g, 'hip-hop') || contains_1(g, 'hip hop') || contains_1(g, 'rap') || contains_1(g, 'trap') || contains_1(g, 'drill') ? Genre_RAP_getInstance() : contains_1(g, 'metal') || contains_1(g, 'rock') || contains_1(g, 'punk') || contains_1(g, 'alternative') || contains_1(g, 'grunge') ? Genre_ROCK_getInstance() : contains_1(g, 'dance') || contains_1(g, 'electro') || contains_1(g, 'house') || contains_1(g, 'techno') || contains_1(g, 'trance') || contains_1(g, 'edm') || contains_1(g, 'dubstep') || contains_1(g, 'drum') ? Genre_EDM_getInstance() : contains_1(g, 'pop') || contains_1(g, 'r&b') || contains_1(g, 'soul') ? Genre_POP_getInstance() : contains_1(g, 'singer') || contains_1(g, 'country') || contains_1(g, 'folk') || contains_1(g, 'jazz') || contains_1(g, 'classical') || contains_1(g, 'klassisk') || contains_1(g, 'acoustic') || contains_1(g, 'soundtrack') ? Genre_STANDARD_getInstance() : null;
}
function announce($this, now) {
  $this.pc_1 = now;
  $this.qc_1 = true;
}
function updateRockness($this, f, dt) {
  var tmp;
  if ($this.qd_1 || equals($this.rc_1, Genre_HARDSTYLE_getInstance()) || equals($this.sc_1, Genre_RAP_getInstance()) || contains_0(get_CALM_LOCK(), $this.sc_1) || equals($this.sc_1, Genre_STANDARD_getInstance())) {
    tmp = 0.0;
  } else {
    var tmp_0;
    var containsArg = f.db_1;
    if (138.0 <= containsArg ? containsArg <= 250.0 : false) {
      tmp_0 = $this.kd_1 > 2.2;
    } else {
      tmp_0 = false;
    }
    if (tmp_0) {
      tmp = 0.0;
    } else {
      var fewKicks = coerceIn_0((2.5 - $this.kd_1) / 0.8, 0.0, 1.0);
      var snares = coerceIn_0(($this.ld_1 - 0.6) / 1.0, 0.0, 1.0);
      var lowSub = 1.0 - 0.5 * coerceIn_0(($this.jd_1 - 0.5) / 0.15, 0.0, 1.0);
      var sound = fewKicks * (0.4 + 0.6 * snares) * lowSub;
      var tmp_1;
      if (equals($this.rc_1, Genre_ROCK_getInstance())) {
        // Inline function 'kotlin.math.max' call
        tmp_1 = Math.max(sound, 0.7);
      } else {
        tmp_1 = sound;
      }
      tmp = tmp_1;
    }
  }
  var target = tmp;
  if ($this.qd_1 || equals($this.rc_1, Genre_HARDSTYLE_getInstance()) || equals($this.sc_1, Genre_RAP_getInstance()) || contains_0(get_CALM_LOCK(), $this.sc_1) || equals($this.sc_1, Genre_STANDARD_getInstance()))
    $this.rd_1 = 0.0;
  else if (f.wa_1 > 0.4) {
    var tmp_2 = $this;
    var tmp_3 = $this.rd_1;
    var tmp_4 = target - $this.rd_1;
    // Inline function 'kotlin.math.exp' call
    var x = -dt / 4.0;
    tmp_2.rd_1 = tmp_3 + tmp_4 * (1.0 - Math.exp(x));
  }
}
function audioGuess($this, bpm) {
  return $this.id_1 > 0.25 && $this.kd_1 >= 2.3 && (138.0 <= bpm ? bpm <= 250.0 : false) ? Genre_HARDSTYLE_getInstance() : $this.id_1 > 0.2 && $this.jd_1 > 0.53 && $this.kd_1 > 2.3 && (138.0 <= bpm ? bpm <= 250.0 : false) ? Genre_HARDSTYLE_getInstance() : $this.mc_1.equals(Genre_HARDSTYLE_getInstance()) && compare($this.oc_1, $this.ed_1) >= 0 && $this.id_1 > 0.12 && $this.kd_1 >= 2.0 ? Genre_HARDSTYLE_getInstance() : $this.id_1 > 0.2 && $this.kd_1 < 2.2 && $this.jd_1 < 0.5 && $this.ld_1 > 1.2 ? Genre_ROCK_getInstance() : $this.jd_1 > 0.6 && $this.id_1 < 0.15 && (bpm < 110.0 || $this.kd_1 < 2.0) ? Genre_RAP_getInstance() : (118.0 <= bpm ? bpm <= 136.0 : false) && $this.kd_1 >= 1.8 && $this.id_1 < 0.2 ? Genre_EDM_getInstance() : Genre_STANDARD_getInstance();
}
function commit($this, g, now, why) {
  if (g.equals($this.mc_1))
    return Unit_instance;
  $this.nc_1 = $this.mc_1;
  $this.mc_1 = g;
  $this.oc_1 = now;
  $this.gd_1 = g;
  $this.hd_1 = now;
  $this.pc_1 = now;
  $this.uc_1 = why;
  if (g.equals(Genre_HARDSTYLE_getInstance()) && !(why === 'valgt'))
    $this.qd_1 = true;
  RaveLog_getInstance().td('RaveGenre', fmt('\u2192 ' + g.ec_1 + ' (' + why + ') apple=' + $this.dd_1 + ' grit=%.2f sub=%.2f kick/s=%.2f snare/s=%.2f', [$this.id_1, $this.jd_1, $this.kd_1, $this.ld_1]));
}
function update$avg(decay, old, v) {
  return old * decay + v * (1.0 - decay);
}
function GenreDetector() {
  this.mc_1 = Genre_HARDSTYLE_getInstance();
  this.nc_1 = Genre_HARDSTYLE_getInstance();
  this.oc_1 = new Long(0, 0);
  this.pc_1 = new Long(0, 0);
  this.qc_1 = false;
  this.rc_1 = null;
  this.sc_1 = null;
  this.tc_1 = false;
  this.uc_1 = '';
  this.vc_1 = 0.0;
  this.wc_1 = 0.0;
  this.xc_1 = 0.0;
  this.yc_1 = 0.0;
  this.zc_1 = new Float32Array(get_entries().m());
  this.ad_1 = null;
  this.bd_1 = null;
  this.cd_1 = null;
  this.dd_1 = null;
  this.ed_1 = new Long(0, 0);
  this.fd_1 = new Long(0, 0);
  this.gd_1 = Genre_HARDSTYLE_getInstance();
  this.hd_1 = new Long(0, 0);
  this.id_1 = 0.0;
  this.jd_1 = 0.0;
  this.kd_1 = 0.0;
  this.ld_1 = 0.0;
  this.md_1 = 0.0;
  this.nd_1 = 0.0;
  this.od_1 = new Long(0, 0);
  this.pd_1 = new Long(0, 0);
  this.qd_1 = false;
  this.rd_1 = 0.1;
}
protoOf(GenreDetector).ud = function () {
  return this.qd_1 && this.sc_1 == null;
};
protoOf(GenreDetector).vd = function (now) {
  this.rc_1 = null;
  this.dd_1 = null;
  this.ed_1 = now;
  this.qc_1 = false;
  this.qd_1 = false;
  this.sc_1 = null;
  this.tc_1 = false;
  this.pd_1 = new Long(0, 0);
  fill_0(this.zc_1, 0.0);
  this.uc_1 = '';
  this.bd_1 = null;
  this.cd_1 = null;
  this.vc_1 = 0.0;
  this.wc_1 = 0.0;
  this.xc_1 = 0.0;
  this.yc_1 = 0.0;
  this.rd_1 = 0.1;
  if (!this.mc_1.equals(Genre_STANDARD_getInstance())) {
    this.nc_1 = this.mc_1;
    this.mc_1 = Genre_STANDARD_getInstance();
    this.oc_1 = now;
  }
  this.gd_1 = this.mc_1;
  this.hd_1 = now;
};
protoOf(GenreDetector).wd = function (appleGenre, appleExact, deezerGenres, chosen, now) {
  this.tc_1 = true;
  this.dd_1 = appleGenre;
  var a = genreFromApple(appleGenre);
  var tmp$ret$0;
  $l$block: {
    // Inline function 'kotlin.collections.firstNotNullOfOrNull' call
    var _iterator__ex2g4s = deezerGenres.j();
    while (_iterator__ex2g4s.k()) {
      var element = _iterator__ex2g4s.l();
      var result = genreFromApple(element);
      if (!(result == null)) {
        tmp$ret$0 = result;
        break $l$block;
      }
    }
    tmp$ret$0 = null;
  }
  var d = tmp$ret$0;
  var tmp$ret$2;
  $l$block_0: {
    // Inline function 'kotlin.collections.firstOrNull' call
    var _iterator__ex2g4s_0 = deezerGenres.j();
    while (_iterator__ex2g4s_0.k()) {
      var element_0 = _iterator__ex2g4s_0.l();
      if (!(genreFromApple(element_0) == null)) {
        tmp$ret$2 = element_0;
        break $l$block_0;
      }
    }
    tmp$ret$2 = null;
  }
  var tmp0_elvis_lhs = tmp$ret$2;
  var deezerName = tmp0_elvis_lhs == null ? firstOrNull(deezerGenres) : tmp0_elvis_lhs;
  var tmp = this;
  tmp.rc_1 = a == null ? d : a;
  var danceGenres = setOf_0([Genre_EDM_getInstance(), Genre_HARDSTYLE_getInstance()]);
  var tmp_0;
  if (contains_0(danceGenres, a)) {
    tmp_0 = true;
  } else {
    var tmp$ret$4;
    $l$block_2: {
      // Inline function 'kotlin.collections.any' call
      var tmp_1;
      if (isInterface(deezerGenres, Collection)) {
        tmp_1 = deezerGenres.o();
      } else {
        tmp_1 = false;
      }
      if (tmp_1) {
        tmp$ret$4 = false;
        break $l$block_2;
      }
      var _iterator__ex2g4s_1 = deezerGenres.j();
      while (_iterator__ex2g4s_1.k()) {
        var element_1 = _iterator__ex2g4s_1.l();
        if (contains_0(danceGenres, genreFromApple(element_1))) {
          tmp$ret$4 = true;
          break $l$block_2;
        }
      }
      tmp$ret$4 = false;
    }
    tmp_0 = tmp$ret$4;
  }
  var dance = tmp_0;
  var tmp_2;
  if (!((chosen == null ? this.cd_1 : chosen) == null)) {
    tmp_2 = to(ensureNotNull(chosen == null ? this.cd_1 : chosen), 'du');
  } else {
    if (!(this.bd_1 == null)) {
      tmp_2 = to(ensureNotNull(this.bd_1), 'stil-l\xE6rer');
    } else {
      if (equals(a, Genre_RAP_getInstance()) && (appleExact || equals(d, Genre_RAP_getInstance())) && !dance) {
        tmp_2 = to(Genre_RAP_getInstance(), 'Apple: ' + appleGenre);
      } else {
        if (a == null && equals(d, Genre_RAP_getInstance())) {
          tmp_2 = to(Genre_RAP_getInstance(), 'Deezer: ' + deezerName);
        } else {
          if (contains_0(get_CALM_LOCK(), a) && (appleExact || equals(d, a)) && !dance) {
            tmp_2 = to(ensureNotNull(a), 'Apple: ' + appleGenre);
          } else {
            if (a == null && contains_0(get_CALM_LOCK(), d)) {
              tmp_2 = to(ensureNotNull(d), 'Deezer: ' + deezerName);
            } else {
              tmp_2 = to(null, '');
            }
          }
        }
      }
    }
  }
  var _destruct__k2r9zo = tmp_2;
  var lock = _destruct__k2r9zo.i9();
  var why = _destruct__k2r9zo.j9();
  if (!(lock == null)) {
    this.sc_1 = lock;
    if (!equals(lock, Genre_HARDSTYLE_getInstance())) {
      this.qd_1 = false;
      this.pd_1 = new Long(0, 0);
    }
    if (equals(lock, Genre_RAP_getInstance()) || get_CALM_LOCK().p(lock))
      this.rd_1 = 0.0;
    if (this.ad_1 == null) {
      commit(this, lock, now, why);
      announce(this, now);
    }
    this.uc_1 = why;
    return Unit_instance;
  }
  var tmp4_elvis_lhs = this.rc_1;
  var tmp_3;
  if (tmp4_elvis_lhs == null) {
    return Unit_instance;
  } else {
    tmp_3 = tmp4_elvis_lhs;
  }
  var g = tmp_3;
  var src = !(a == null) ? 'Apple: ' + appleGenre : 'Deezer: ' + deezerName;
  if (this.ad_1 == null && !g.equals(Genre_EDM_getInstance())) {
    commit(this, g, now, src);
    announce(this, now);
    this.uc_1 = src;
  }
};
protoOf(GenreDetector).xd = function (f, now) {
  var tmp;
  if (equalsLong(this.fd_1, new Long(0, 0))) {
    tmp = 0.0;
  } else {
    // Inline function 'kotlin.Long.div' call
    var this_0 = subtract(now, this.fd_1);
    var tmp$ret$0 = toNumber(this_0) / 1000.0;
    tmp = coerceIn_0(tmp$ret$0, 0.0, 0.2);
  }
  var dt = tmp;
  this.fd_1 = now;
  // Inline function 'kotlin.math.exp' call
  var x = -dt / 8.0;
  var decay = Math.exp(x);
  this.id_1 = update$avg(decay, this.id_1, f.cb_1);
  this.jd_1 = update$avg(decay, this.jd_1, f.gb_1);
  var kickHit = f.ua_1 > 0.95 && this.md_1 <= 0.95 ? 1.0 : 0.0;
  var snareHit = f.eb_1 > 0.95 && this.nd_1 <= 0.95 ? 1.0 : 0.0;
  this.md_1 = f.ua_1;
  this.nd_1 = f.eb_1;
  this.kd_1 = this.kd_1 * decay + kickHit / 8.0;
  this.ld_1 = this.ld_1 * decay + snareHit / 8.0;
  updateRockness(this, f, dt);
  var _array__4zh2yp = this.zc_1;
  var _index_0__fvwizt = this.mc_1.e1_1;
  _array__4zh2yp[_index_0__fvwizt] = _array__4zh2yp[_index_0__fvwizt] + dt;
  if (f.wa_1 > 0.05)
    this.yc_1 = this.yc_1 + dt;
  var tmp_0 = this;
  var tmp_1 = this.wc_1;
  var tmp_2 = f.wa_1 - this.wc_1;
  // Inline function 'kotlin.math.exp' call
  var x_0 = -dt / 1.5;
  tmp_0.wc_1 = tmp_1 + tmp_2 * (1.0 - Math.exp(x_0));
  var tmp_3 = this;
  var tmp_4 = this.xc_1;
  var tmp_5 = f.wa_1 - this.xc_1;
  // Inline function 'kotlin.math.exp' call
  var x_1 = -dt / (this.yc_1 < 10.0 ? 1.5 : 40.0);
  tmp_3.xc_1 = tmp_4 + tmp_5 * (1.0 - Math.exp(x_1));
  var lift = this.yc_1 < 10.0 ? 0.0 : coerceIn_0((this.wc_1 - this.xc_1 - 0.015) / 0.07, 0.0, 1.0);
  var tmp_6 = this;
  var tmp_7 = this.vc_1;
  var tmp_8 = lift - this.vc_1;
  // Inline function 'kotlin.math.exp' call
  var x_2 = -dt / 0.8;
  tmp_6.vc_1 = tmp_7 + tmp_8 * (1.0 - Math.exp(x_2));
  if (compare(subtract(now, this.od_1), new Long(5000, 0)) >= 0) {
    this.od_1 = now;
    RaveLog_getInstance().td('RaveGenre', fmt('n\xE5=' + this.mc_1.ec_1 + ' apple=' + this.dd_1 + ' bpm=%.0f grit=%.2f sub=%.2f kick/s=%.2f snare/s=%.2f rock=%.2f refreng=%.2f \u2192 lyd sier ' + audioGuess(this, f.db_1).ec_1, [f.db_1, this.id_1, this.jd_1, this.kd_1, this.ld_1, this.rd_1, this.vc_1]));
  }
  var tmp0_safe_receiver = this.ad_1;
  if (tmp0_safe_receiver == null)
    null;
  else {
    // Inline function 'kotlin.let' call
    if (!tmp0_safe_receiver.equals(this.mc_1)) {
      commit(this, tmp0_safe_receiver, now, 'valgt');
    }
    return this.mc_1;
  }
  var tmp1_safe_receiver = this.sc_1;
  if (tmp1_safe_receiver == null)
    null;
  else {
    // Inline function 'kotlin.let' call
    if (!tmp1_safe_receiver.equals(this.mc_1)) {
      // Inline function 'kotlin.text.ifBlank' call
      var this_1 = this.uc_1;
      var tmp_9;
      if (isBlank(this_1)) {
        tmp_9 = 'l\xE5st';
      } else {
        tmp_9 = this_1;
      }
      var tmp$ret$9 = tmp_9;
      commit(this, tmp1_safe_receiver, now, tmp$ret$9);
    }
    return this.mc_1;
  }
  var metaKnown = this.tc_1 || compare(subtract(now, this.ed_1), new Long(4000, 0)) >= 0;
  if (!equals(this.rc_1, Genre_ROCK_getInstance()) && f.bb_1 > 0.45 && f.cb_1 > 0.3) {
    if (equalsLong(this.pd_1, new Long(0, 0)))
      this.pd_1 = now;
  } else if (f.bb_1 < 0.2)
    this.pd_1 = new Long(0, 0);
  if (compare(this.pd_1, new Long(0, 0)) > 0 && compare(subtract(now, this.pd_1), new Long(800, 0)) >= 0 && !this.mc_1.equals(Genre_HARDSTYLE_getInstance()) && metaKnown) {
    commit(this, Genre_HARDSTYLE_getInstance(), now, 'r\xE5tt drop');
  }
  if ((this.rc_1 == null || equals(this.rc_1, Genre_EDM_getInstance())) && compare(subtract(now, this.ed_1), new Long(8000, 0)) < 0)
    return this.mc_1;
  if (!this.qc_1) {
    announce(this, now);
  }
  var audio = audioGuess(this, f.db_1);
  var calm = f.wa_1 < 0.2;
  var containsArg = f.db_1;
  var hardstyleTempo = 138.0 <= containsArg ? containsArg <= 250.0 : false;
  var obviousHardstyle = hardstyleTempo && this.kd_1 > 2.2;
  var target = this.qd_1 ? Genre_HARDSTYLE_getInstance() : obviousHardstyle && !equals(this.rc_1, Genre_ROCK_getInstance()) && !(contains_0(get_CALM_LOCK(), this.rc_1) || equals(this.rc_1, Genre_RAP_getInstance())) ? Genre_HARDSTYLE_getInstance() : obviousHardstyle && this.id_1 > 0.12 ? Genre_HARDSTYLE_getInstance() : equals(this.rc_1, Genre_EDM_getInstance()) && hardstyleTempo ? Genre_HARDSTYLE_getInstance() : equals(this.rc_1, Genre_EDM_getInstance()) && this.id_1 > 0.25 ? Genre_HARDSTYLE_getInstance() : compare(this.pd_1, new Long(0, 0)) > 0 ? Genre_HARDSTYLE_getInstance() : calm ? Genre_STANDARD_getInstance() : audio.equals(Genre_HARDSTYLE_getInstance()) ? Genre_HARDSTYLE_getInstance() : !(this.rc_1 == null) ? ensureNotNull(this.rc_1) : audio;
  if (target.equals(Genre_HARDSTYLE_getInstance()) && this.mc_1.equals(Genre_HARDSTYLE_getInstance()) && compare(this.oc_1, this.ed_1) >= 0)
    this.qd_1 = true;
  if (!target.equals(this.gd_1)) {
    this.gd_1 = target;
    this.hd_1 = now;
  }
  var needed = this.mc_1.equals(Genre_STANDARD_getInstance()) && !calm ? new Long(1500, 0) : this.gd_1.equals(Genre_HARDSTYLE_getInstance()) && this.id_1 > 0.3 ? new Long(2000, 0) : this.gd_1.equals(Genre_STANDARD_getInstance()) ? new Long(5000, 0) : new Long(6000, 0);
  if (!this.gd_1.equals(this.mc_1) && compare(subtract(now, this.hd_1), needed) >= 0) {
    commit(this, this.gd_1, now, calm ? 'rolig del' : 'lyd');
  }
  return this.mc_1;
};
var static_init_called_2;
function static_init_2() {
  if (static_init_called_2)
    return Unit_instance;
  static_init_called_2 = true;
  SongPart_INTRO_instance = new SongPart('INTRO', 0, 'intro');
  SongPart_VOCAL_instance = new SongPart('VOCAL', 1, 'synging');
  SongPart_BREAKDOWN_instance = new SongPart('BREAKDOWN', 2, 'breakdown');
  SongPart_BUILDUP_instance = new SongPart('BUILDUP', 3, 'build-up');
  SongPart_DROP_instance = new SongPart('DROP', 4, 'drop');
  SongPart_GROOVE_instance = new SongPart('GROOVE', 5, 'mellom drops');
  SongPart_OUTRO_instance = new SongPart('OUTRO', 6, 'avslutning');
  SongPart_ANTI_CLIMAX_instance = new SongPart('ANTI_CLIMAX', 7, 'anti-climax');
}
var SongPart_INTRO_instance;
var SongPart_VOCAL_instance;
var SongPart_BREAKDOWN_instance;
var SongPart_BUILDUP_instance;
var SongPart_DROP_instance;
var SongPart_GROOVE_instance;
var SongPart_OUTRO_instance;
var SongPart_ANTI_CLIMAX_instance;
function values_0() {
  static_init_2();
  return [SongPart_INTRO_getInstance(), SongPart_VOCAL_getInstance(), SongPart_BREAKDOWN_getInstance(), SongPart_BUILDUP_getInstance(), SongPart_DROP_getInstance(), SongPart_GROOVE_getInstance(), SongPart_OUTRO_getInstance(), SongPart_ANTI_CLIMAX_getInstance()];
}
function get_entries_0() {
  static_init_2();
  if ($ENTRIES_0 == null)
    $ENTRIES_0 = enumEntries(values_0());
  return $ENTRIES_0;
}
var $ENTRIES_0;
function SongPart(name, ordinal, label) {
  Enum.call(this, name, ordinal);
  this.ae_1 = label;
}
var static_init_called_3;
function static_init_3() {
  if (static_init_called_3)
    return Unit_instance;
  static_init_called_3 = true;
  DropKind_NONE_instance = new DropKind('NONE', 0, '');
  DropKind_PENDING_instance = new DropKind('PENDING', 1, 'DROP');
  DropKind_FIRST_instance = new DropKind('FIRST', 2, 'F\xD8RSTE DROP');
  DropKind_MIDDLE_instance = new DropKind('MIDDLE', 3, 'DROP');
  DropKind_LAST_instance = new DropKind('LAST', 4, 'SISTE DROP');
}
var DropKind_NONE_instance;
var DropKind_PENDING_instance;
var DropKind_FIRST_instance;
var DropKind_MIDDLE_instance;
var DropKind_LAST_instance;
function DropKind(name, ordinal, label) {
  Enum.call(this, name, ordinal);
  this.de_1 = label;
}
function StructureHud(part, barInPhrase, phrase, ready, subRelDb, airTrendDb, build, grit, screech, vocalHint, bpm) {
  part = part === VOID ? 'INTRO' : part;
  barInPhrase = barInPhrase === VOID ? 0 : barInPhrase;
  phrase = phrase === VOID ? 0 : phrase;
  ready = ready === VOID ? false : ready;
  subRelDb = subRelDb === VOID ? 0.0 : subRelDb;
  airTrendDb = airTrendDb === VOID ? 0.0 : airTrendDb;
  build = build === VOID ? 0.0 : build;
  grit = grit === VOID ? 0.0 : grit;
  screech = screech === VOID ? 0.0 : screech;
  vocalHint = vocalHint === VOID ? false : vocalHint;
  bpm = bpm === VOID ? 0.0 : bpm;
  this.ee_1 = part;
  this.fe_1 = barInPhrase;
  this.ge_1 = phrase;
  this.he_1 = ready;
  this.ie_1 = subRelDb;
  this.je_1 = airTrendDb;
  this.ke_1 = build;
  this.le_1 = grit;
  this.me_1 = screech;
  this.ne_1 = vocalHint;
  this.oe_1 = bpm;
}
protoOf(StructureHud).toString = function () {
  return 'StructureHud(part=' + this.ee_1 + ', barInPhrase=' + this.fe_1 + ', phrase=' + this.ge_1 + ', ready=' + this.he_1 + ', subRelDb=' + this.ie_1 + ', airTrendDb=' + this.je_1 + ', build=' + this.ke_1 + ', grit=' + this.le_1 + ', screech=' + this.me_1 + ', vocalHint=' + this.ne_1 + ', bpm=' + this.oe_1 + ')';
};
protoOf(StructureHud).hashCode = function () {
  var result = getStringHashCode(this.ee_1);
  result = imul_0(result, 31) + this.fe_1 | 0;
  result = imul_0(result, 31) + this.ge_1 | 0;
  result = imul_0(result, 31) + getBooleanHashCode(this.he_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.ie_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.je_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.ke_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.le_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.me_1) | 0;
  result = imul_0(result, 31) + getBooleanHashCode(this.ne_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.oe_1) | 0;
  return result;
};
protoOf(StructureHud).equals = function (other) {
  if (this === other)
    return true;
  if (!(other instanceof StructureHud))
    return false;
  if (!(this.ee_1 === other.ee_1))
    return false;
  if (!(this.fe_1 === other.fe_1))
    return false;
  if (!(this.ge_1 === other.ge_1))
    return false;
  if (!(this.he_1 === other.he_1))
    return false;
  if (!equals(this.ie_1, other.ie_1))
    return false;
  if (!equals(this.je_1, other.je_1))
    return false;
  if (!equals(this.ke_1, other.ke_1))
    return false;
  if (!equals(this.le_1, other.le_1))
    return false;
  if (!equals(this.me_1, other.me_1))
    return false;
  if (!(this.ne_1 === other.ne_1))
    return false;
  if (!equals(this.oe_1, other.oe_1))
    return false;
  return true;
};
function PartyTuning() {
  PartyTuning_instance = this;
  this.pe_1 = -2.5;
  this.qe_1 = 2.0;
  this.re_1 = -3.0;
  this.se_1 = -1.5;
  this.te_1 = -4.0;
  this.ue_1 = 2.0;
  this.ve_1 = -99.0;
  this.we_1 = 0.02;
  this.xe_1 = -0.04;
  this.ye_1 = false;
}
var PartyTuning_instance;
function PartyTuning_getInstance() {
  if (PartyTuning_instance == null)
    new PartyTuning();
  return PartyTuning_instance;
}
function followMap($this, next, f, now) {
  $this.jg_1 = true;
  var a = $this.fg_1.rh_1;
  if (next.equals(SongPart_DROP_getInstance())) {
    var tmp;
    if (a == null) {
      tmp = null;
    } else {
      // Inline function 'kotlin.let' call
      tmp = a.bi_1.equals(SongPart_DROP_getInstance()) ? a.ii_1 : a.ii_1 + 1 | 0;
    }
    var tmp1_elvis_lhs = tmp;
    var number = tmp1_elvis_lhs == null ? 0 : tmp1_elvis_lhs;
    if ($this.ze_1.equals(SongPart_DROP_getInstance()) && !$this.af_1.equals(DropKind_PENDING_getInstance()) && !$this.af_1.equals(DropKind_NONE_getInstance()) && (number === 0 || $this.gg_1 === 0 || number === $this.gg_1)) {
      if (number > 0) {
        $this.gg_1 = number;
        // Inline function 'kotlin.collections.getOrPut' call
        var this_0 = $this.hg_1;
        var value = this_0.b1(number);
        var tmp_0;
        if (value == null) {
          var answer = $this.ih_1;
          this_0.p2(number, answer);
          tmp_0 = answer;
        } else {
          tmp_0 = value;
        }
      }
      return Unit_instance;
    }
    var counted = $this.ze_1.equals(SongPart_DROP_getInstance()) && $this.af_1.equals(DropKind_NONE_getInstance());
    $this.gg_1 = number;
    var early = $this.ze_1.equals(SongPart_DROP_getInstance());
    if (!early) {
      $this.eh_1 = now;
      var tmp_1 = $this;
      var tmp0 = $this.jf_1;
      // Inline function 'kotlin.comparisons.minOf' call
      var b = $this.sf_1 + 3.0;
      tmp_1.fh_1 = Math.min(tmp0, b);
      $this.gh_1 = $this.hf_1;
      voteBoundary($this, f.nb_1);
    }
    var moreToCome = !(a == null) && number < a.ji_1;
    var tmp_2 = $this;
    var tmp_3;
    var tmp_4;
    if (number > 0) {
      var tmp2_safe_receiver = $this.fg_1.qh_1;
      tmp_4 = (tmp2_safe_receiver == null ? null : tmp2_safe_receiver.ni_1) === true;
    } else {
      tmp_4 = false;
    }
    if (tmp_4) {
      tmp_3 = number;
    } else {
      if (counted) {
        tmp_3 = $this.ih_1;
      } else {
        var tmp3_elvis_lhs = $this.hg_1.b1(number);
        tmp_3 = tmp3_elvis_lhs == null ? $this.ih_1 + 1 | 0 : tmp3_elvis_lhs;
      }
    }
    tmp_2.ih_1 = tmp_3;
    if (number > 0) {
      var tmp0_0 = $this.hg_1;
      // Inline function 'kotlin.collections.set' call
      var value_0 = $this.ih_1;
      tmp0_0.p2(number, value_0);
    }
    $this.pf_1 = now;
    $this.ah_1 = false;
    $this.bh_1 = true;
    $this.hh_1 = new Long(0, 0);
    $this.ch_1 = new Long(0, 0);
    $this.kh_1 = $this.jh_1 ? 0.1 : 0.0;
    $this.jh_1 = false;
    $this.af_1 = $this.eg_1 >= 0.6 && !moreToCome ? DropKind_LAST_getInstance() : $this.ih_1 === 1 ? DropKind_FIRST_getInstance() : DropKind_MIDDLE_getInstance();
    show($this, $this.af_1.de_1, now, true);
    enter($this, SongPart_DROP_getInstance(), now, 'sangkart');
  } else {
    if ((a == null ? null : a.ci_1) === true)
      $this.jh_1 = true;
    $this.af_1 = DropKind_NONE_getInstance();
    $this.kh_1 = 0.0;
    $this.hh_1 = new Long(0, 0);
    $this.gg_1 = 0;
    if (!$this.ze_1.equals(next)) {
      enter($this, next, now, 'sangkart');
    }
    if (!next.equals(SongPart_INTRO_getInstance()))
      $this.bh_1 = true;
    $this.ah_1 = next.equals(SongPart_BUILDUP_getInstance()) || next.equals(SongPart_BREAKDOWN_getInstance()) || next.equals(SongPart_VOCAL_getInstance()) || next.equals(SongPart_ANTI_CLIMAX_getInstance());
  }
}
function db($this, x) {
  // Inline function 'kotlin.math.max' call
  // Inline function 'kotlin.math.log10' call
  var x_0 = Math.max(x, 2.5);
  return 20.0 * log10(x_0);
}
function show($this, text, now, always) {
  always = always === VOID ? false : always;
  if (!always && (text === $this.bf_1 || compare(subtract(now, $this.mh_1), new Long(6000, 0)) < 0))
    return Unit_instance;
  $this.bf_1 = text;
  $this.cf_1 = now;
  $this.mh_1 = now;
}
function enter($this, next, now, why) {
  if (next.equals($this.ze_1))
    return Unit_instance;
  RaveLog_getInstance().td('RaveGenre', 'del: ' + $this.ze_1.ae_1 + ' \u2192 ' + next.ae_1 + ' (' + why + ')');
  if ($this.ze_1.equals(SongPart_DROP_getInstance()))
    $this.wg_1 = now;
  if (next.equals(SongPart_DROP_getInstance())) {
    $this.qg_1 = new Long(0, 0);
    $this.xg_1 = new Long(0, 0);
  }
  $this.ze_1 = next;
  $this.gf_1 = now;
  switch (next.e1_1) {
    case 3:
      $this.ah_1 = true;
      $this.bh_1 = true;
      show($this, 'BUILD-UP', now);
      break;
    case 2:
      $this.ah_1 = true;
      $this.bh_1 = true;
      show($this, 'BREAKDOWN', now);
      break;
    case 1:
      $this.ah_1 = true;
      $this.bh_1 = true;
      show($this, 'BREAKDOWN (SYNG?)', now);
      break;
    case 7:
      $this.ah_1 = true;
      $this.bh_1 = true;
      show($this, 'ANTI-CLIMAX', now);
      break;
    default:
      break;
  }
}
function voteBoundary($this, beat) {
  var _array__4zh2yp = $this.nh_1;
  var _index_0__fvwizt = ((beat % 32 | 0) + 32 | 0) % 32 | 0;
  _array__4zh2yp[_index_0__fvwizt] = _array__4zh2yp[_index_0__fvwizt] + 1 | 0;
}
function update$ema(dt, old, v, s) {
  var tmp = v - old;
  // Inline function 'kotlin.math.exp' call
  var x = -dt / s;
  return old + tmp * (1.0 - Math.exp(x));
}
function HardstyleStructure() {
  this.ze_1 = SongPart_INTRO_getInstance();
  this.af_1 = DropKind_NONE_getInstance();
  this.bf_1 = '';
  this.cf_1 = new Long(0, 0);
  this.df_1 = new StructureHud();
  this.ef_1 = new Long(0, 0);
  this.ff_1 = new Long(0, 0);
  this.gf_1 = new Long(0, 0);
  this.hf_1 = 0.0;
  this.if_1 = 0.0;
  this.jf_1 = 0.0;
  this.kf_1 = 0.0;
  this.lf_1 = 0.0;
  this.mf_1 = 0.0;
  this.nf_1 = 0.0;
  this.of_1 = 0.0;
  this.pf_1 = new Long(0, 0);
  this.qf_1 = new Long(0, 0);
  this.rf_1 = 0.0;
  this.sf_1 = 0.0;
  this.tf_1 = 0.0;
  this.uf_1 = 0.0;
  this.vf_1 = 0.0;
  this.wf_1 = new Long(0, 0);
  this.xf_1 = false;
  this.yf_1 = false;
  this.zf_1 = new Long(0, 0);
  this.ag_1 = true;
  this.bg_1 = false;
  this.cg_1 = false;
  this.dg_1 = 1600.0;
  this.eg_1 = -1.0;
  this.fg_1 = new SongMapFollower();
  this.gg_1 = 0;
  this.hg_1 = HashMap_init_$Create$();
  this.ig_1 = new Long(0, 0);
  this.jg_1 = false;
  this.kg_1 = 0.0;
  this.lg_1 = 0.0;
  this.mg_1 = 0.0;
  this.ng_1 = 0.0;
  this.og_1 = 0.0;
  this.pg_1 = 0.0;
  this.qg_1 = new Long(0, 0);
  this.rg_1 = null;
  this.sg_1 = null;
  this.tg_1 = 0.0;
  this.ug_1 = new Long(0, 0);
  this.vg_1 = 0.0;
  this.wg_1 = new Long(0, 0);
  this.xg_1 = new Long(0, 0);
  this.yg_1 = 0.0;
  this.zg_1 = 0.0;
  this.ah_1 = false;
  this.bh_1 = false;
  this.ch_1 = new Long(0, 0);
  this.dh_1 = new Long(0, 0);
  this.eh_1 = new Long(0, 0);
  this.fh_1 = 0.0;
  this.gh_1 = 0.0;
  this.hh_1 = new Long(0, 0);
  this.ih_1 = 0;
  this.jh_1 = false;
  this.kh_1 = 0.0;
  this.lh_1 = 0.4;
  this.mh_1 = new Long(0, 0);
  this.nh_1 = new Int32Array(32);
  this.oh_1 = -1;
}
protoOf(HardstyleStructure).si = function () {
  return this.ze_1.equals(SongPart_DROP_getInstance()) && !this.af_1.equals(DropKind_PENDING_getInstance());
};
protoOf(HardstyleStructure).ti = function () {
  return this.ih_1;
};
protoOf(HardstyleStructure).ui = function () {
  return this.fg_1.rh_1;
};
protoOf(HardstyleStructure).vi = function () {
  return this.fg_1.th_1;
};
protoOf(HardstyleStructure).vd = function (now) {
  this.ze_1 = SongPart_INTRO_getInstance();
  this.af_1 = DropKind_NONE_getInstance();
  this.bf_1 = '';
  this.cf_1 = new Long(0, 0);
  this.df_1 = new StructureHud();
  this.ff_1 = now;
  this.gf_1 = now;
  this.xf_1 = false;
  this.yf_1 = false;
  this.zf_1 = new Long(0, 0);
  this.qg_1 = new Long(0, 0);
  this.xg_1 = new Long(0, 0);
  this.yg_1 = 0.0;
  this.zg_1 = 0.0;
  this.wg_1 = new Long(0, 0);
  this.sg_1 = null;
  this.tg_1 = 0.0;
  this.vg_1 = 0.0;
  this.ug_1 = new Long(0, 0);
  this.ah_1 = false;
  this.bh_1 = false;
  this.ch_1 = new Long(0, 0);
  this.dh_1 = new Long(0, 0);
  this.eh_1 = new Long(0, 0);
  this.hh_1 = new Long(0, 0);
  this.ih_1 = 0;
  this.jh_1 = false;
  this.kh_1 = 0.0;
  this.lh_1 = 0.4;
  this.mh_1 = new Long(0, 0);
  fill(this.nh_1, 0);
  this.oh_1 = -1;
  this.wf_1 = new Long(0, 0);
  this.tf_1 = 0.0;
  this.mf_1 = 0.0;
  this.fg_1.wi(null);
  this.jg_1 = false;
  this.ig_1 = new Long(0, 0);
  this.gg_1 = 0;
  this.hg_1.x2();
  this.nf_1 = 0.0;
  this.of_1 = 0.0;
  this.pf_1 = new Long(0, 0);
  this.qf_1 = new Long(0, 0);
};
protoOf(HardstyleStructure).wi = function (map) {
  this.fg_1.wi(map);
  this.jg_1 = false;
  this.gg_1 = 0;
  this.hg_1.x2();
};
protoOf(HardstyleStructure).xi = function () {
  return this.fg_1.yi();
};
protoOf(HardstyleStructure).zi = function (f, now, positionMs, durationMs) {
  var tmp;
  if (equalsLong(this.ef_1, new Long(0, 0))) {
    tmp = 0.0;
  } else {
    // Inline function 'kotlin.Long.div' call
    var this_0 = subtract(now, this.ef_1);
    var tmp$ret$0 = toNumber(this_0) / 1000.0;
    tmp = coerceIn_0(tmp$ret$0, 0.0, 0.2);
  }
  var dt = tmp;
  this.ef_1 = now;
  if (equalsLong(this.ff_1, new Long(0, 0))) {
    this.ff_1 = now;
    this.gf_1 = now;
  }
  var subDb = db(this, f.lb_1);
  var airDb = db(this, f.kb_1);
  if (!this.xf_1) {
    this.hf_1 = subDb;
    this.if_1 = subDb;
    this.jf_1 = subDb;
    this.kf_1 = airDb;
    this.lf_1 = airDb;
    this.rf_1 = subDb;
    this.sf_1 = subDb;
    this.nf_1 = f.rb_1;
    this.of_1 = f.rb_1;
    this.xf_1 = true;
    this.kg_1 = subDb;
    this.lg_1 = airDb;
    this.mg_1 = db(this, f.mb_1);
    this.ng_1 = this.kg_1;
    this.og_1 = this.lg_1;
    this.pg_1 = this.mg_1;
  }
  if (!this.yf_1 && compare(subtract(now, this.ff_1), new Long(1500, 0)) >= 0 && compare(positionMs, new Long(0, 0)) >= 0) {
    this.yf_1 = true;
    if (compare(subtract(positionMs, subtract(now, this.ff_1)), new Long(30000, 0)) > 0) {
      this.bh_1 = true;
      this.ah_1 = true;
    }
  }
  this.hf_1 = update$ema(dt, this.hf_1, subDb, 0.25);
  this.if_1 = update$ema(dt, this.if_1, subDb, 1.0);
  this.jf_1 = update$ema(dt, this.jf_1, subDb, 8.0);
  var tmp_0 = this;
  var tmp0 = this.if_1;
  // Inline function 'kotlin.math.max' call
  var b = this.rf_1 - dt * (6.0 / 25.0);
  tmp_0.rf_1 = Math.max(tmp0, b);
  var tmp_1 = this;
  var tmp0_0 = this.if_1;
  // Inline function 'kotlin.comparisons.minOf' call
  var b_0 = this.sf_1 + dt * 1.5;
  tmp_1.sf_1 = Math.min(tmp0_0, b_0);
  this.kf_1 = update$ema(dt, this.kf_1, airDb, 1.0);
  this.lf_1 = update$ema(dt, this.lf_1, airDb, 8.0);
  this.mf_1 = update$ema(dt, this.mf_1, f.cb_1, 1.0);
  this.kg_1 = update$ema(dt, this.kg_1, subDb, 2.0);
  this.lg_1 = update$ema(dt, this.lg_1, airDb, 2.0);
  this.mg_1 = update$ema(dt, this.mg_1, db(this, f.mb_1), 2.0);
  var fall = dt * 0.05;
  var tmp_2 = this;
  var tmp0_1 = this.kg_1;
  // Inline function 'kotlin.math.max' call
  var b_1 = this.ng_1 - fall;
  tmp_2.ng_1 = Math.max(tmp0_1, b_1);
  var tmp_3 = this;
  var tmp0_2 = this.lg_1;
  // Inline function 'kotlin.math.max' call
  var b_2 = this.og_1 - fall;
  tmp_3.og_1 = Math.max(tmp0_2, b_2);
  var tmp_4 = this;
  var tmp0_3 = this.mg_1;
  // Inline function 'kotlin.math.max' call
  var b_3 = this.pg_1 - fall;
  tmp_4.pg_1 = Math.max(tmp0_3, b_3);
  this.yg_1 = (this.lg_1 - this.og_1 + (this.mg_1 - this.pg_1)) / 2.0;
  this.zg_1 = this.kg_1 - this.ng_1;
  var warmedUp = compare(subtract(now, this.ff_1), new Long(20000, 0)) > 0;
  var print = this.rg_1;
  if (!(print == null) && PartyTuning_getInstance().ye_1 && f.za_1.m() === print.length) {
    var tmp0_elvis_lhs = this.sg_1;
    var tmp_5;
    if (tmp0_elvis_lhs == null) {
      // Inline function 'kotlin.also' call
      var this_1 = new Float32Array(print.length);
      this.sg_1 = this_1;
      tmp_5 = this_1;
    } else {
      tmp_5 = tmp0_elvis_lhs;
    }
    var e = tmp_5;
    // Inline function 'kotlin.math.exp' call
    var x = -dt / 4.0;
    var a = 1.0 - Math.exp(x);
    var d = 0.0;
    var na = 0.0;
    var nb = 0.0;
    var inductionVariable = 0;
    var last = e.length - 1 | 0;
    if (inductionVariable <= last)
      do {
        var i = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        e[i] = e[i] + (f.za_1.n(i) - e[i]) * a;
        d = d + e[i] * print[i];
        na = na + e[i] * e[i];
        nb = nb + print[i] * print[i];
      }
       while (inductionVariable <= last);
    var tmp_6;
    if (na > 0.0 && nb > 0.0) {
      var tmp_7 = d;
      // Inline function 'kotlin.math.sqrt' call
      var x_0 = na * nb;
      tmp_6 = tmp_7 / Math.sqrt(x_0);
    } else {
      tmp_6 = 0.0;
    }
    var like = tmp_6;
    var tmp_8 = this;
    var tmp_9;
    if (this.tg_1 === 0.0) {
      tmp_9 = like;
    } else {
      var tmp_10 = this.tg_1;
      var tmp_11 = like - this.tg_1;
      // Inline function 'kotlin.math.exp' call
      var x_1 = -dt / 30.0;
      tmp_9 = tmp_10 + tmp_11 * (1.0 - Math.exp(x_1));
    }
    tmp_8.tg_1 = tmp_9;
    this.vg_1 = like - this.tg_1;
  }
  var printOk = !(print == null) && PartyTuning_getInstance().ye_1 && warmedUp;
  this.nf_1 = update$ema(dt, this.nf_1, f.rb_1, 1.0);
  this.of_1 = update$ema(dt, this.of_1, f.rb_1, 8.0);
  var kickHit = f.ua_1 > 0.95 && this.vf_1 <= 0.95;
  var snareHit = f.eb_1 > 0.95 && this.uf_1 <= 0.95;
  this.vf_1 = f.ua_1;
  this.uf_1 = f.eb_1;
  if (kickHit)
    this.wf_1 = now;
  var tmp_12 = this;
  var tmp_13 = this.tf_1;
  // Inline function 'kotlin.math.exp' call
  var x_2 = -dt / 2.0;
  tmp_12.tf_1 = tmp_13 * Math.exp(x_2) + (snareHit ? 1.0 : 0.0) / 2.0;
  var tmp_14;
  var containsArg = f.db_1;
  if (100.0 <= containsArg ? containsArg <= 260.0 : false) {
    tmp_14 = 240000.0 / f.db_1;
  } else {
    tmp_14 = 1600.0;
  }
  var barMs = tmp_14;
  this.dg_1 = barMs;
  var forced = this.bg_1 || compare(now, this.zf_1) < 0;
  this.cg_1 = (!this.bg_1 && compare(now, this.zf_1) < 0);
  var subRel = this.if_1 - this.jf_1;
  var subHitRel = this.hf_1 - this.jf_1;
  var airTrend = this.kf_1 - this.lf_1;
  var songFraction = compare(durationMs, new Long(0, 0)) > 0 && compare(positionMs, new Long(0, 0)) >= 0 ? toNumber(positionMs) / toNumber(durationMs) : -1.0;
  this.eg_1 = songFraction;
  var remainingMs = compare(durationMs, new Long(0, 0)) > 0 && compare(positionMs, new Long(0, 0)) >= 0 ? subtract(durationMs, positionMs) : new Long(-1, -1);
  var kickGone = equalsLong(this.wf_1, new Long(0, 0)) || toNumber(subtract(now, this.wf_1)) > barMs;
  if (!this.bh_1 && toNumber(subtract(now, this.ff_1)) > 32 * barMs)
    this.bh_1 = true;
  var riser = airTrend > 0.0 ? coerceIn_0((this.nf_1 - this.of_1) / 0.12, 0.0, 1.0) : 0.0;
  var build = 0.4 * coerceIn_0(-subRel / 6.0, 0.0, 1.0) + 0.25 * coerceIn_0(airTrend / 4.0, 0.0, 1.0) + 0.15 * coerceIn_0((this.tf_1 - 1.0) / 3.0, 0.0, 1.0) + 0.2 * riser;
  var buildEvidence = build >= 0.55 && subRel < -3.0 && (airTrend > 1.5 || this.tf_1 > 2.0 || riser > 0.5);
  if (buildEvidence) {
    if (equalsLong(this.ch_1, new Long(0, 0)))
      this.ch_1 = now;
    this.dh_1 = new Long(0, 0);
  } else {
    if (equalsLong(this.dh_1, new Long(0, 0)))
      this.dh_1 = now;
    if (compare(subtract(now, this.dh_1), new Long(1000, 0)) > 0)
      this.ch_1 = new Long(0, 0);
  }
  var subUp = (subHitRel >= 6.0 || (this.hf_1 - this.sf_1 >= 6.0 && this.hf_1 >= this.rf_1 - 3.0)) && f.lb_1 > 8.0;
  if (!subUp)
    this.ig_1 = new Long(0, 0);
  else if (equalsLong(this.ig_1, new Long(0, 0)))
    this.ig_1 = now;
  var slam = subUp && compare(subtract(now, this.ig_1), new Long(500, 0)) < 0 && compare(subtract(now, this.wf_1), new Long(300, 0)) < 0;
  var tmp_15;
  if (forced) {
    this.fg_1.ea(new Long(-1, -1), false, barMs);
    tmp_15 = null;
  } else {
    tmp_15 = this.fg_1.ea(positionMs, slam, barMs);
  }
  var mapped = tmp_15;
  var tmp_16;
  if (equals(mapped, SongPart_BUILDUP_getInstance())) {
    var tmp1_safe_receiver = this.fg_1.rh_1;
    var tmp_17;
    if (tmp1_safe_receiver == null) {
      tmp_17 = null;
    } else {
      // Inline function 'kotlin.let' call
      tmp_17 = (tmp1_safe_receiver.li_1.equals(MapSource_TAP_getInstance()) && !tmp1_safe_receiver.ci_1);
    }
    tmp_16 = tmp_17 === true;
  } else {
    tmp_16 = false;
  }
  var liveMayDrop = tmp_16;
  this.jg_1 = false;
  if (!(mapped == null) && !(liveMayDrop && slam) && !(liveMayDrop && this.ze_1.equals(SongPart_DROP_getInstance()))) {
    followMap(this, mapped, f, now);
  } else {
    if (this.ze_1.e1_1 === 4) {
      if (!forced && this.af_1.equals(DropKind_PENDING_getInstance()) && toNumber(subtract(now, this.eh_1)) >= barMs) {
        var atLoudLevel = this.if_1 >= this.rf_1 - 3.0 && !kickGone && this.if_1 - this.fh_1 >= 1.5;
        var fullEnough = !warmedUp || (this.yg_1 >= PartyTuning_getInstance().te_1 && this.zg_1 >= PartyTuning_getInstance().ve_1);
        if (!fullEnough) {
          this.af_1 = DropKind_NONE_getInstance();
          this.sf_1 = this.if_1;
          RaveLog_getInstance().td('RaveGenre', fmt('ikke drop: diskant/vokal %.1f dB under toppen', [-this.yg_1]));
          enter(this, SongPart_BREAKDOWN_getInstance(), now, 'ikke fullt nok for drop');
        } else if (this.if_1 - this.fh_1 >= 3.0 || atLoudLevel || (printOk && !kickGone && this.vg_1 >= PartyTuning_getInstance().we_1)) {
          this.ih_1 = this.ih_1 + 1 | 0;
          this.pf_1 = this.eh_1;
          this.ah_1 = false;
          this.kh_1 = this.jh_1 ? 0.1 : 0.0;
          this.jh_1 = false;
          this.af_1 = songFraction >= 0.6 ? DropKind_LAST_getInstance() : this.ih_1 === 1 ? DropKind_FIRST_getInstance() : DropKind_MIDDLE_getInstance();
          show(this, this.af_1.de_1, now, true);
          RaveLog_getInstance().td('RaveGenre', fmt('ekte drop #' + this.ih_1 + ' \u2192 ' + this.af_1.de_1 + ' (%.0f%% ut, sub +%.1f dB)', [songFraction * 100.0, this.if_1 - this.fh_1]));
        } else {
          this.jh_1 = true;
          this.af_1 = DropKind_NONE_getInstance();
          if (f.ib_1 > 0.35 && this.mf_1 > 0.25) {
            RaveLog_getInstance().td('RaveGenre', fmt('ANTI-CLIMAX (sub bare +%.1f dB, screech %.2f)', [this.if_1 - this.fh_1, f.ib_1]));
            enter(this, SongPart_ANTI_CLIMAX_getInstance(), now, 'anti-climax');
          } else {
            show(this, 'FAKE DROP', now, compare(subtract(now, this.qf_1), new Long(8000, 0)) > 0);
            RaveLog_getInstance().td('RaveGenre', fmt('FAKE DROP (sub bare +%.1f dB etter 1 takt)', [this.if_1 - this.fh_1]));
            enter(this, kickGone ? SongPart_BREAKDOWN_getInstance() : SongPart_BUILDUP_getInstance(), now, 'fake drop');
          }
          this.qf_1 = now;
          this.sf_1 = this.if_1;
          this.ah_1 = true;
        }
      }
      if (!forced && this.ze_1.equals(SongPart_DROP_getInstance()) && !this.af_1.equals(DropKind_PENDING_getInstance())) {
        if (this.if_1 < this.gh_1 - 6.0 || kickGone) {
          if (equalsLong(this.hh_1, new Long(0, 0)))
            this.hh_1 = now;
        } else
          this.hh_1 = new Long(0, 0);
        if (compare(this.hh_1, new Long(0, 0)) > 0 && toNumber(subtract(now, this.hh_1)) >= barMs) {
          this.af_1 = DropKind_NONE_getInstance();
          this.kh_1 = 0.0;
          this.hh_1 = new Long(0, 0);
          enter(this, kickGone ? SongPart_BREAKDOWN_getInstance() : compare(this.ch_1, new Long(0, 0)) > 0 ? SongPart_BUILDUP_getInstance() : SongPart_GROOVE_getInstance(), now, 'bassen borte i 1 takt');
        } else if (compare(this.ch_1, new Long(0, 0)) > 0 && compare(subtract(now, this.ch_1), new Long(2000, 0)) >= 0) {
          this.af_1 = DropKind_NONE_getInstance();
          this.kh_1 = 0.0;
          this.hh_1 = new Long(0, 0);
          enter(this, SongPart_BUILDUP_getInstance(), now, 'build-up inni dropet');
        } else if (warmedUp) {
          var buildSig = this.zg_1 < PartyTuning_getInstance().re_1 && this.yg_1 > PartyTuning_getInstance().se_1;
          var unlike = printOk && PartyTuning_getInstance().xe_1 < 0.0 && this.vg_1 < PartyTuning_getInstance().xe_1;
          var dull = this.yg_1 < PartyTuning_getInstance().pe_1 || unlike;
          this.xg_1 = buildSig ? equalsLong(this.xg_1, new Long(0, 0)) ? now : this.xg_1 : new Long(0, 0);
          this.qg_1 = dull ? equalsLong(this.qg_1, new Long(0, 0)) ? now : this.qg_1 : new Long(0, 0);
          if (compare(this.xg_1, new Long(0, 0)) > 0 && toNumber(subtract(now, this.xg_1)) >= barMs) {
            this.af_1 = DropKind_NONE_getInstance();
            this.kh_1 = 0.0;
            this.xg_1 = new Long(0, 0);
            this.qg_1 = new Long(0, 0);
            enter(this, SongPart_BUILDUP_getInstance(), now, 'lite sub, full diskant');
          } else if (compare(this.qg_1, new Long(0, 0)) > 0 && toNumber(subtract(now, this.qg_1)) >= PartyTuning_getInstance().qe_1 * barMs) {
            this.af_1 = DropKind_NONE_getInstance();
            this.kh_1 = 0.0;
            this.xg_1 = new Long(0, 0);
            this.qg_1 = new Long(0, 0);
            enter(this, SongPart_BREAKDOWN_getInstance(), now, fmt('diskant/vokal ned %.1f dB', [this.yg_1]));
          }
        }
      }
    } else {
      var tmp_18;
      if (compare(this.pf_1, new Long(0, 0)) > 0) {
        var tmp_19 = subtract(now, this.pf_1);
        var tmp0_4 = new Long(16000, 0);
        // Inline function 'kotlin.comparisons.minOf' call
        var b_4 = numberToLong(8 * barMs);
        var tmp$ret$14 = compare(tmp0_4, b_4) <= 0 ? tmp0_4 : b_4;
        tmp_18 = compare(tmp_19, tmp$ret$14) < 0;
      } else {
        tmp_18 = false;
      }
      var lockedOut = tmp_18;
      var afterFake = compare(this.qf_1, new Long(0, 0)) > 0 && compare(subtract(now, this.qf_1), numberToLong(2 * barMs)) < 0;
      var unprepared = !this.ah_1 && (this.ze_1.equals(SongPart_INTRO_getInstance()) || this.ze_1.equals(SongPart_GROOVE_getInstance()) || this.ze_1.equals(SongPart_BREAKDOWN_getInstance()));
      var introDropOk = unprepared && toNumber(subtract(now, this.ff_1)) > 16 * barMs;
      var blockedByCorrection = this.bg_1 || (forced && !this.ag_1) || (compare(this.wg_1, new Long(0, 0)) > 0 && toNumber(subtract(now, this.wg_1)) < PartyTuning_getInstance().ue_1 * barMs);
      var mayDrop = !lockedOut && !afterFake && !blockedByCorrection && (this.ah_1 || introDropOk || this.ze_1.equals(SongPart_BUILDUP_getInstance()) || this.ze_1.equals(SongPart_BREAKDOWN_getInstance()) || this.ze_1.equals(SongPart_VOCAL_getInstance()) || this.ze_1.equals(SongPart_ANTI_CLIMAX_getInstance()));
      var backFromDip = this.hf_1 - this.sf_1 >= 6.0 && this.hf_1 >= this.rf_1 - 3.0;
      var hit = unprepared ? backFromDip : subHitRel >= 6.0 || backFromDip;
      if (mayDrop && hit && f.lb_1 > 8.0 && compare(subtract(now, this.wf_1), new Long(300, 0)) < 0) {
        this.eh_1 = now;
        var tmp_20 = this;
        var tmp0_5 = this.jf_1;
        // Inline function 'kotlin.comparisons.minOf' call
        var b_5 = this.sf_1 + 3.0;
        tmp_20.fh_1 = Math.min(tmp0_5, b_5);
        this.gh_1 = this.hf_1;
        this.af_1 = DropKind_PENDING_getInstance();
        this.bh_1 = true;
        this.zf_1 = new Long(0, 0);
        voteBoundary(this, f.nb_1);
        enter(this, SongPart_DROP_getInstance(), now, fmt('sub +%.1f dB', [subHitRel]));
      } else {
        var next = (compare(new Long(0, 0), remainingMs) <= 0 ? compare(remainingMs, numberToLong(16 * barMs)) <= 0 : false) && compare(subtract(now, this.ff_1), new Long(30000, 0)) > 0 ? SongPart_OUTRO_getInstance() : compare(this.ch_1, new Long(0, 0)) > 0 && compare(subtract(now, this.ch_1), new Long(2000, 0)) >= 0 ? SongPart_BUILDUP_getInstance() : this.ze_1.equals(SongPart_BUILDUP_getInstance()) && compare(this.ch_1, new Long(0, 0)) > 0 ? SongPart_BUILDUP_getInstance() : this.ah_1 && (this.ze_1.equals(SongPart_BUILDUP_getInstance()) || this.ze_1.equals(SongPart_BREAKDOWN_getInstance()) || this.ze_1.equals(SongPart_ANTI_CLIMAX_getInstance())) && f.ib_1 > 0.35 && subRel < -2.0 && !kickGone && this.mf_1 > 0.25 ? SongPart_ANTI_CLIMAX_getInstance() : kickGone && !this.ze_1.equals(SongPart_INTRO_getInstance()) ? f.mb_1 > 3.0 && f.va_1 > 0.08 ? SongPart_VOCAL_getInstance() : SongPart_BREAKDOWN_getInstance() : kickGone && this.ze_1.equals(SongPart_INTRO_getInstance()) && compare(subtract(now, this.ff_1), new Long(8000, 0)) > 0 ? SongPart_BREAKDOWN_getInstance() : !this.bh_1 ? SongPart_INTRO_getInstance() : SongPart_BREAKDOWN_getInstance();
        if (!forced && !next.equals(this.ze_1) && compare(subtract(now, this.gf_1), numberToLong(barMs)) >= 0) {
          enter(this, next, now, 'takt-bevis');
          if (next.equals(SongPart_BREAKDOWN_getInstance()) && !kickGone)
            this.ah_1 = false;
        }
      }
    }
  }
  var tmp0_6 = get_indices(this.nh_1);
  var tmp$ret$16;
  $l$block_0: {
    // Inline function 'kotlin.collections.maxByOrNull' call
    var iterator = tmp0_6.j();
    if (!iterator.k()) {
      tmp$ret$16 = null;
      break $l$block_0;
    }
    var maxElem = iterator.l();
    if (!iterator.k()) {
      tmp$ret$16 = maxElem;
      break $l$block_0;
    }
    var it = maxElem;
    var maxValue = this.nh_1[it];
    do {
      var e_0 = iterator.l();
      var v = this.nh_1[e_0];
      if (compareTo(maxValue, v) < 0) {
        maxElem = e_0;
        maxValue = v;
      }
    }
     while (iterator.k());
    tmp$ret$16 = maxElem;
  }
  var tmp3_elvis_lhs = tmp$ret$16;
  var phase = tmp3_elvis_lhs == null ? 0 : tmp3_elvis_lhs;
  var pos = (((f.nb_1 - phase | 0) % 32 | 0) + 32 | 0) % 32 | 0;
  var barInPhrase = (pos / 4 | 0) + 1 | 0;
  // Inline function 'kotlin.floorDiv' call
  var this_2 = f.nb_1 - phase | 0;
  var q = this_2 / 32 | 0;
  if ((this_2 ^ 32) < 0 && !(imul_0(q, 32) === this_2)) {
    q = q - 1 | 0;
  }
  var phrase = q + 1 | 0;
  var tmp_21;
  switch (this.ze_1.e1_1) {
    case 4:
      var tmp_22;
      if (this.af_1.equals(DropKind_PENDING_getInstance())) {
        tmp_22 = 'DROP?';
      } else {
        // Inline function 'kotlin.text.ifBlank' call
        var this_3 = this.af_1.de_1;
        var tmp_23;
        if (isBlank(this_3)) {
          tmp_23 = 'DROP';
        } else {
          tmp_23 = this_3;
        }
        tmp_22 = tmp_23;
      }

      tmp_21 = tmp_22;
      break;
    case 3:
      tmp_21 = fmt('BUILD-UP %.0f%%', [build * 100.0]);
      break;
    case 1:
      tmp_21 = 'BREAKDOWN (SYNG?)';
      break;
    default:
      // Inline function 'kotlin.text.uppercase' call

      // Inline function 'kotlin.js.asDynamic' call

      tmp_21 = this.ze_1.ae_1.toUpperCase();
      break;
  }
  var partName = tmp_21;
  // Inline function 'kotlin.takeIf' call
  var this_4 = this.fg_1.rh_1;
  var tmp_24;
  if (this.jg_1 && this.ze_1.equals(SongPart_BUILDUP_getInstance())) {
    tmp_24 = this_4;
  } else {
    tmp_24 = null;
  }
  var a_0 = tmp_24;
  var toDrop = !(a_0 == null) && !a_0.ci_1 && equals(a_0.fi_1, SongPart_DROP_getInstance()) && !a_0.gi_1;
  var lastMapBar = !(a_0 == null) && !a_0.ci_1 && (a_0.bi_1.equals(SongPart_DROP_getInstance()) || (toDrop && toNumber(a_0.ei_1) <= barMs));
  var tmp_25;
  if (a_0 == null) {
    tmp_25 = build;
  } else if (lastMapBar) {
    tmp_25 = 1.0;
  } else {
    var tmp0_7 = coerceAtMost_0(build, 0.7);
    // Inline function 'kotlin.math.max' call
    var b_6 = a_0.di_1 * 0.7;
    tmp_25 = Math.max(tmp0_7, b_6);
  }
  var buildShown = tmp_25;
  var barShown = a_0 == null ? barInPhrase : lastMapBar ? 8 : coerceAtMost(barInPhrase, 7);
  var readyShown = a_0 == null ? this.ah_1 : toDrop || lastMapBar;
  this.df_1 = new StructureHud(partName, barShown, phrase, readyShown, subRel, airTrend, buildShown, this.mf_1, f.ib_1, this.ze_1.equals(SongPart_VOCAL_getInstance()), f.db_1);
  var bar = f.nb_1 / 4 | 0;
  if (!(bar === this.oh_1)) {
    this.oh_1 = bar;
    RaveLog_getInstance().td('RaveGenre', fmt('takt %d/8 frase %d | %s | sub %+.1f dB (treff %+.1f) diskant %+.1f dB build %.0f%% grit %.2f snare/s %.1f klar=%b', [barInPhrase, phrase, partName, subRel, subHitRel, airTrend, build * 100.0, this.mf_1, this.tf_1, this.ah_1]));
  }
  var boost = this.kh_1;
  var tmp_26;
  switch (this.ze_1.e1_1) {
    case 0:
      tmp_26 = 0.4;
      break;
    case 2:
    case 1:
      tmp_26 = 0.5;
      break;
    case 3:
      tmp_26 = coerceIn_0(0.55 + buildShown * 0.25, 0.55, 0.8);
      break;
    case 4:
      var tmp_27;
      switch (this.af_1.e1_1) {
        case 1:
          tmp_27 = 0.9;
          break;
        case 2:
          tmp_27 = 0.9 + boost;
          break;
        case 3:
          tmp_27 = 1.0 + boost;
          break;
        case 4:
          tmp_27 = 1.2 + boost;
          break;
        case 0:
          tmp_27 = 1.0;
          break;
        default:
          noWhenBranchMatchedException();
          break;
      }

      tmp_26 = tmp_27;
      break;
    case 5:
      tmp_26 = 0.55;
      break;
    case 7:
      tmp_26 = 0.6;
      break;
    case 6:
      tmp_26 = 0.35;
      break;
    default:
      noWhenBranchMatchedException();
      break;
  }
  var target = tmp_26;
  var rate = target > this.lh_1 && this.ze_1.equals(SongPart_DROP_getInstance()) ? 0.05 : 0.6;
  var tmp_28 = this;
  var tmp_29 = this.lh_1;
  var tmp_30 = target - this.lh_1;
  // Inline function 'kotlin.math.exp' call
  var x_3 = -dt / rate;
  tmp_28.lh_1 = tmp_29 + tmp_30 * (1.0 - Math.exp(x_3));
  return this.lh_1;
};
var static_init_called_4;
function static_init_4() {
  if (static_init_called_4)
    return Unit_instance;
  static_init_called_4 = true;
  HardSub_EUPHORIC_instance = new HardSub('EUPHORIC', 0, 'EUFORISK', 0.6, 0.6, 0.9, 1.0, 0.0);
  HardSub_RAW_instance = new HardSub('RAW', 1, 'RAW', 1.0, 1.0, 1.0, 1.0, 1.3);
  HardSub_HARDCORE_instance = new HardSub('HARDCORE', 2, 'HARDCORE', 1.1, 0.9, 1.0, 1.1, 1.0);
  HardSub_UPTEMPO_instance = new HardSub('UPTEMPO', 3, 'UPTEMPO', 0.9, 0.8, 1.0, 1.2, 0.8);
  HardSub_FRENCHCORE_instance = new HardSub('FRENCHCORE', 4, 'FRENCHCORE', 0.8, 0.7, 1.0, 1.3, 0.7);
}
var HardSub_EUPHORIC_instance;
var HardSub_RAW_instance;
var HardSub_HARDCORE_instance;
var HardSub_UPTEMPO_instance;
var HardSub_FRENCHCORE_instance;
function HardSub(name, ordinal, label, shake, strobe, spike, particles, screech) {
  Enum.call(this, name, ordinal);
  this.cj_1 = label;
  this.dj_1 = shake;
  this.ej_1 = strobe;
  this.fj_1 = spike;
  this.gj_1 = particles;
  this.hj_1 = screech;
}
function HardSubDetector() {
  this.ij_1 = HardSub_RAW_getInstance();
  this.jj_1 = new Long(0, 0);
  this.kj_1 = new Float32Array(12);
  this.lj_1 = 0;
  this.mj_1 = 0;
  this.nj_1 = new Long(0, 0);
  this.oj_1 = 0.0;
  this.pj_1 = 0.0;
  this.qj_1 = 0.0;
  this.rj_1 = new Long(0, 0);
  this.sj_1 = HardSub_RAW_getInstance();
  this.tj_1 = new Long(0, 0);
  this.uj_1 = false;
  this.vj_1 = null;
}
protoOf(HardSubDetector).wj = function () {
  this.lj_1 = 0;
  this.mj_1 = 0;
  this.oj_1 = 0.0;
  this.pj_1 = 0.0;
  this.uj_1 = false;
  this.vj_1 = null;
};
protoOf(HardSubDetector).xd = function (f, now) {
  var tmp;
  if (equalsLong(this.rj_1, new Long(0, 0))) {
    tmp = 0.0;
  } else {
    // Inline function 'kotlin.Long.div' call
    var this_0 = subtract(now, this.rj_1);
    var tmp$ret$0 = toNumber(this_0) / 1000.0;
    tmp = coerceIn_0(tmp$ret$0, 0.0, 0.2);
  }
  var dt = tmp;
  this.rj_1 = now;
  // Inline function 'kotlin.math.exp' call
  var x = -dt / 8.0;
  var d = Math.exp(x);
  this.oj_1 = this.oj_1 * d + f.cb_1 * (1.0 - d);
  this.pj_1 = this.pj_1 * d + f.ib_1 * (1.0 - d);
  this.qj_1 = this.qj_1 * d + f.tb_1 * (1.0 - d);
  if (f.db_1 > 0.0 && compare(subtract(now, this.nj_1), new Long(1000, 0)) >= 0) {
    this.nj_1 = now;
    this.kj_1[this.mj_1] = f.db_1;
    this.mj_1 = (this.mj_1 + 1 | 0) % this.kj_1.length | 0;
    var tmp_0 = this;
    var tmp0 = this.lj_1 + 1 | 0;
    // Inline function 'kotlin.comparisons.minOf' call
    var b = this.kj_1.length;
    tmp_0.lj_1 = Math.min(tmp0, b);
  }
  if (!(this.vj_1 == null))
    return this.ij_1;
  if (this.lj_1 < 5)
    return this.ij_1;
  var bpm = sorted(copyOf_1(this.kj_1, this.lj_1)).n(this.lj_1 / 2 | 0);
  var guess = bpm >= 222.0 ? HardSub_FRENCHCORE_getInstance() : bpm >= 188.0 ? HardSub_UPTEMPO_getInstance() : bpm >= 162.0 ? HardSub_HARDCORE_getInstance() : this.qj_1 > 0.5 && this.oj_1 < 0.35 ? HardSub_EUPHORIC_getInstance() : this.oj_1 > 0.22 || this.pj_1 > 0.08 ? HardSub_RAW_getInstance() : HardSub_EUPHORIC_getInstance();
  if (!guess.equals(this.sj_1)) {
    this.sj_1 = guess;
    this.tj_1 = now;
  }
  var needed = this.uj_1 ? new Long(40000, 0) : new Long(12000, 0);
  if (!this.sj_1.equals(this.ij_1) && compare(subtract(now, this.tj_1), needed) >= 0 || (!this.uj_1 && this.sj_1.equals(this.ij_1) && compare(subtract(now, this.tj_1), new Long(12000, 0)) >= 0)) {
    this.uj_1 = true;
    if (this.sj_1.equals(this.ij_1))
      return this.ij_1;
    this.ij_1 = this.sj_1;
    this.jj_1 = now;
    RaveLog_getInstance().td('RaveGenre', fmt('undersjanger \u2192 ' + this.ij_1.cj_1 + ' (bpm=%.0f grit=%.2f screech=%.2f)', [bpm, this.oj_1, this.pj_1]));
  }
  return this.ij_1;
};
function blendFrames$l($t, x, y) {
  return x + (y - x) * $t;
}
function Genre_HARDSTYLE_getInstance() {
  static_init_1();
  return Genre_HARDSTYLE_instance;
}
function Genre_RAP_getInstance() {
  static_init_1();
  return Genre_RAP_instance;
}
function Genre_ROCK_getInstance() {
  static_init_1();
  return Genre_ROCK_instance;
}
function Genre_EDM_getInstance() {
  static_init_1();
  return Genre_EDM_instance;
}
function Genre_STANDARD_getInstance() {
  static_init_1();
  return Genre_STANDARD_instance;
}
function Genre_POP_getInstance() {
  static_init_1();
  return Genre_POP_instance;
}
function Genre_REGGAE_getInstance() {
  static_init_1();
  return Genre_REGGAE_instance;
}
function Genre_REGGAETON_getInstance() {
  static_init_1();
  return Genre_REGGAETON_instance;
}
function SongPart_INTRO_getInstance() {
  static_init_2();
  return SongPart_INTRO_instance;
}
function SongPart_VOCAL_getInstance() {
  static_init_2();
  return SongPart_VOCAL_instance;
}
function SongPart_BREAKDOWN_getInstance() {
  static_init_2();
  return SongPart_BREAKDOWN_instance;
}
function SongPart_BUILDUP_getInstance() {
  static_init_2();
  return SongPart_BUILDUP_instance;
}
function SongPart_DROP_getInstance() {
  static_init_2();
  return SongPart_DROP_instance;
}
function SongPart_GROOVE_getInstance() {
  static_init_2();
  return SongPart_GROOVE_instance;
}
function SongPart_OUTRO_getInstance() {
  static_init_2();
  return SongPart_OUTRO_instance;
}
function SongPart_ANTI_CLIMAX_getInstance() {
  static_init_2();
  return SongPart_ANTI_CLIMAX_instance;
}
function DropKind_NONE_getInstance() {
  static_init_3();
  return DropKind_NONE_instance;
}
function DropKind_PENDING_getInstance() {
  static_init_3();
  return DropKind_PENDING_instance;
}
function DropKind_FIRST_getInstance() {
  static_init_3();
  return DropKind_FIRST_instance;
}
function DropKind_MIDDLE_getInstance() {
  static_init_3();
  return DropKind_MIDDLE_instance;
}
function DropKind_LAST_getInstance() {
  static_init_3();
  return DropKind_LAST_instance;
}
function HardSub_EUPHORIC_getInstance() {
  static_init_4();
  return HardSub_EUPHORIC_instance;
}
function HardSub_RAW_getInstance() {
  static_init_4();
  return HardSub_RAW_instance;
}
function HardSub_HARDCORE_getInstance() {
  static_init_4();
  return HardSub_HARDCORE_instance;
}
function HardSub_UPTEMPO_getInstance() {
  static_init_4();
  return HardSub_UPTEMPO_instance;
}
function HardSub_FRENCHCORE_getInstance() {
  static_init_4();
  return HardSub_FRENCHCORE_instance;
}
var properties_initialized_GenreDetector_kt_v6qdkp;
function _init_properties_GenreDetector_kt__z0odbr() {
  if (!properties_initialized_GenreDetector_kt_v6qdkp) {
    properties_initialized_GenreDetector_kt_v6qdkp = true;
    CALM_LOCK = setOf_0([Genre_POP_getInstance(), Genre_STANDARD_getInstance(), Genre_REGGAE_getInstance(), Genre_REGGAETON_getInstance()]);
  }
}
function HardstyleFrame(bass, kick, highs, energy, burst, build, spectrum, highMotion, heavy, grit, bpm, snare, crash, sub, level, screech, bassLevel, air, subLevel, presence, beat, beatAt, beatPeriod, beatConfidence, noise, centroid, offbeat, vocal, vocalHit, gritFx, heavyFx) {
  bass = bass === VOID ? 0.0 : bass;
  kick = kick === VOID ? 0.0 : kick;
  highs = highs === VOID ? 0.0 : highs;
  energy = energy === VOID ? 0.0 : energy;
  burst = burst === VOID ? 0.0 : burst;
  build = build === VOID ? 0.0 : build;
  spectrum = spectrum === VOID ? get_SILENT_SPECTRUM() : spectrum;
  highMotion = highMotion === VOID ? 0.0 : highMotion;
  heavy = heavy === VOID ? 0.0 : heavy;
  grit = grit === VOID ? 0.0 : grit;
  bpm = bpm === VOID ? 0.0 : bpm;
  snare = snare === VOID ? 0.0 : snare;
  crash = crash === VOID ? 0.0 : crash;
  sub = sub === VOID ? 0.0 : sub;
  level = level === VOID ? 0.0 : level;
  screech = screech === VOID ? 0.0 : screech;
  bassLevel = bassLevel === VOID ? 0.0 : bassLevel;
  air = air === VOID ? 0.0 : air;
  subLevel = subLevel === VOID ? 0.0 : subLevel;
  presence = presence === VOID ? 0.0 : presence;
  beat = beat === VOID ? 0 : beat;
  beatAt = beatAt === VOID ? new Long(0, 0) : beatAt;
  beatPeriod = beatPeriod === VOID ? 0.0 : beatPeriod;
  beatConfidence = beatConfidence === VOID ? 0 : beatConfidence;
  noise = noise === VOID ? 0.0 : noise;
  centroid = centroid === VOID ? 0.0 : centroid;
  offbeat = offbeat === VOID ? 0.0 : offbeat;
  vocal = vocal === VOID ? 0.0 : vocal;
  vocalHit = vocalHit === VOID ? 0.0 : vocalHit;
  gritFx = gritFx === VOID ? 0.0 : gritFx;
  heavyFx = heavyFx === VOID ? 0.0 : heavyFx;
  this.ta_1 = bass;
  this.ua_1 = kick;
  this.va_1 = highs;
  this.wa_1 = energy;
  this.xa_1 = burst;
  this.ya_1 = build;
  this.za_1 = spectrum;
  this.ab_1 = highMotion;
  this.bb_1 = heavy;
  this.cb_1 = grit;
  this.db_1 = bpm;
  this.eb_1 = snare;
  this.fb_1 = crash;
  this.gb_1 = sub;
  this.hb_1 = level;
  this.ib_1 = screech;
  this.jb_1 = bassLevel;
  this.kb_1 = air;
  this.lb_1 = subLevel;
  this.mb_1 = presence;
  this.nb_1 = beat;
  this.ob_1 = beatAt;
  this.pb_1 = beatPeriod;
  this.qb_1 = beatConfidence;
  this.rb_1 = noise;
  this.sb_1 = centroid;
  this.tb_1 = offbeat;
  this.ub_1 = vocal;
  this.vb_1 = vocalHit;
  this.wb_1 = gritFx;
  this.xb_1 = heavyFx;
}
protoOf(HardstyleFrame).xj = function (bass, kick, highs, energy, burst, build, spectrum, highMotion, heavy, grit, bpm, snare, crash, sub, level, screech, bassLevel, air, subLevel, presence, beat, beatAt, beatPeriod, beatConfidence, noise, centroid, offbeat, vocal, vocalHit, gritFx, heavyFx) {
  return new HardstyleFrame(bass, kick, highs, energy, burst, build, spectrum, highMotion, heavy, grit, bpm, snare, crash, sub, level, screech, bassLevel, air, subLevel, presence, beat, beatAt, beatPeriod, beatConfidence, noise, centroid, offbeat, vocal, vocalHit, gritFx, heavyFx);
};
protoOf(HardstyleFrame).lc = function (bass, kick, highs, energy, burst, build, spectrum, highMotion, heavy, grit, bpm, snare, crash, sub, level, screech, bassLevel, air, subLevel, presence, beat, beatAt, beatPeriod, beatConfidence, noise, centroid, offbeat, vocal, vocalHit, gritFx, heavyFx, $super) {
  bass = bass === VOID ? this.ta_1 : bass;
  kick = kick === VOID ? this.ua_1 : kick;
  highs = highs === VOID ? this.va_1 : highs;
  energy = energy === VOID ? this.wa_1 : energy;
  burst = burst === VOID ? this.xa_1 : burst;
  build = build === VOID ? this.ya_1 : build;
  spectrum = spectrum === VOID ? this.za_1 : spectrum;
  highMotion = highMotion === VOID ? this.ab_1 : highMotion;
  heavy = heavy === VOID ? this.bb_1 : heavy;
  grit = grit === VOID ? this.cb_1 : grit;
  bpm = bpm === VOID ? this.db_1 : bpm;
  snare = snare === VOID ? this.eb_1 : snare;
  crash = crash === VOID ? this.fb_1 : crash;
  sub = sub === VOID ? this.gb_1 : sub;
  level = level === VOID ? this.hb_1 : level;
  screech = screech === VOID ? this.ib_1 : screech;
  bassLevel = bassLevel === VOID ? this.jb_1 : bassLevel;
  air = air === VOID ? this.kb_1 : air;
  subLevel = subLevel === VOID ? this.lb_1 : subLevel;
  presence = presence === VOID ? this.mb_1 : presence;
  beat = beat === VOID ? this.nb_1 : beat;
  beatAt = beatAt === VOID ? this.ob_1 : beatAt;
  beatPeriod = beatPeriod === VOID ? this.pb_1 : beatPeriod;
  beatConfidence = beatConfidence === VOID ? this.qb_1 : beatConfidence;
  noise = noise === VOID ? this.rb_1 : noise;
  centroid = centroid === VOID ? this.sb_1 : centroid;
  offbeat = offbeat === VOID ? this.tb_1 : offbeat;
  vocal = vocal === VOID ? this.ub_1 : vocal;
  vocalHit = vocalHit === VOID ? this.vb_1 : vocalHit;
  gritFx = gritFx === VOID ? this.wb_1 : gritFx;
  heavyFx = heavyFx === VOID ? this.xb_1 : heavyFx;
  return $super === VOID ? this.xj(bass, kick, highs, energy, burst, build, spectrum, highMotion, heavy, grit, bpm, snare, crash, sub, level, screech, bassLevel, air, subLevel, presence, beat, beatAt, beatPeriod, beatConfidence, noise, centroid, offbeat, vocal, vocalHit, gritFx, heavyFx) : $super.xj.call(this, bass, kick, highs, energy, burst, build, spectrum, highMotion, heavy, grit, bpm, snare, crash, sub, level, screech, bassLevel, air, subLevel, presence, beat, beatAt, beatPeriod, beatConfidence, noise, centroid, offbeat, vocal, vocalHit, gritFx, heavyFx);
};
protoOf(HardstyleFrame).toString = function () {
  return 'HardstyleFrame(bass=' + this.ta_1 + ', kick=' + this.ua_1 + ', highs=' + this.va_1 + ', energy=' + this.wa_1 + ', burst=' + this.xa_1 + ', build=' + this.ya_1 + ', spectrum=' + toString_1(this.za_1) + ', highMotion=' + this.ab_1 + ', heavy=' + this.bb_1 + ', grit=' + this.cb_1 + ', bpm=' + this.db_1 + ', snare=' + this.eb_1 + ', crash=' + this.fb_1 + ', sub=' + this.gb_1 + ', level=' + this.hb_1 + ', screech=' + this.ib_1 + ', bassLevel=' + this.jb_1 + ', air=' + this.kb_1 + ', subLevel=' + this.lb_1 + ', presence=' + this.mb_1 + ', beat=' + this.nb_1 + ', beatAt=' + this.ob_1.toString() + ', beatPeriod=' + this.pb_1 + ', beatConfidence=' + this.qb_1 + ', noise=' + this.rb_1 + ', centroid=' + this.sb_1 + ', offbeat=' + this.tb_1 + ', vocal=' + this.ub_1 + ', vocalHit=' + this.vb_1 + ', gritFx=' + this.wb_1 + ', heavyFx=' + this.xb_1 + ')';
};
protoOf(HardstyleFrame).hashCode = function () {
  var result = getNumberHashCode(this.ta_1);
  result = imul_0(result, 31) + getNumberHashCode(this.ua_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.va_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.wa_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.xa_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.ya_1) | 0;
  result = imul_0(result, 31) + hashCode_0(this.za_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.ab_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.bb_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.cb_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.db_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.eb_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.fb_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.gb_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.hb_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.ib_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.jb_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.kb_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.lb_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.mb_1) | 0;
  result = imul_0(result, 31) + this.nb_1 | 0;
  result = imul_0(result, 31) + this.ob_1.hashCode() | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.pb_1) | 0;
  result = imul_0(result, 31) + this.qb_1 | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.rb_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.sb_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.tb_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.ub_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.vb_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.wb_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.xb_1) | 0;
  return result;
};
protoOf(HardstyleFrame).equals = function (other) {
  if (this === other)
    return true;
  if (!(other instanceof HardstyleFrame))
    return false;
  if (!equals(this.ta_1, other.ta_1))
    return false;
  if (!equals(this.ua_1, other.ua_1))
    return false;
  if (!equals(this.va_1, other.va_1))
    return false;
  if (!equals(this.wa_1, other.wa_1))
    return false;
  if (!equals(this.xa_1, other.xa_1))
    return false;
  if (!equals(this.ya_1, other.ya_1))
    return false;
  if (!equals(this.za_1, other.za_1))
    return false;
  if (!equals(this.ab_1, other.ab_1))
    return false;
  if (!equals(this.bb_1, other.bb_1))
    return false;
  if (!equals(this.cb_1, other.cb_1))
    return false;
  if (!equals(this.db_1, other.db_1))
    return false;
  if (!equals(this.eb_1, other.eb_1))
    return false;
  if (!equals(this.fb_1, other.fb_1))
    return false;
  if (!equals(this.gb_1, other.gb_1))
    return false;
  if (!equals(this.hb_1, other.hb_1))
    return false;
  if (!equals(this.ib_1, other.ib_1))
    return false;
  if (!equals(this.jb_1, other.jb_1))
    return false;
  if (!equals(this.kb_1, other.kb_1))
    return false;
  if (!equals(this.lb_1, other.lb_1))
    return false;
  if (!equals(this.mb_1, other.mb_1))
    return false;
  if (!(this.nb_1 === other.nb_1))
    return false;
  if (!equalsLong(this.ob_1, other.ob_1))
    return false;
  if (!equals(this.pb_1, other.pb_1))
    return false;
  if (!(this.qb_1 === other.qb_1))
    return false;
  if (!equals(this.rb_1, other.rb_1))
    return false;
  if (!equals(this.sb_1, other.sb_1))
    return false;
  if (!equals(this.tb_1, other.tb_1))
    return false;
  if (!equals(this.ub_1, other.ub_1))
    return false;
  if (!equals(this.vb_1, other.vb_1))
    return false;
  if (!equals(this.wb_1, other.wb_1))
    return false;
  if (!equals(this.xb_1, other.xb_1))
    return false;
  return true;
};
function forEffects(_this__u8e3s4) {
  var tmp0_grit = _this__u8e3s4.wb_1;
  var tmp1_heavy = _this__u8e3s4.xb_1;
  return _this__u8e3s4.lc(VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, tmp1_heavy, tmp0_grit);
}
function accept$smooth(dt, old, target, seconds) {
  var tmp = target - old;
  // Inline function 'kotlin.math.exp' call
  var x = -dt / seconds;
  return old + tmp * (1 - Math.exp(x));
}
function accept$held(sinceKick, dt, now, last) {
  var tmp;
  if (compare(sinceKick, new Long(600, 0)) > 0) {
    // Inline function 'kotlin.math.exp' call
    var x = -dt / 0.3;
    tmp = last * Math.exp(x);
  } else if (compare(new Long(50, 0), sinceKick) <= 0 ? compare(sinceKick, new Long(250, 0)) <= 0 : false) {
    tmp = now;
  } else {
    // Inline function 'kotlin.math.exp' call
    var x_0 = -dt / 0.6;
    tmp = last * Math.exp(x_0);
  }
  return tmp;
}
function accept$heavyFrom(norm, lift, loudRel, g) {
  return coerceIn_0((norm * norm * (0.4 * g + 0.15 * lift + 0.25 * loudRel + 0.2 * norm) - 0.12) / 0.4, 0.0, 1.0);
}
function HardstyleAudio() {
  this.yj_1 = new HardstyleSpectrum();
  this.zj_1 = new DisplaySpectrum();
  this.ak_1 = 8.0;
  this.bk_1 = 0.0;
  this.ck_1 = 0.0;
  this.dk_1 = new Long(0, 0);
  this.ek_1 = new Long(-1000, -1);
  this.fk_1 = new Long(-5000, -1);
  this.gk_1 = 0.0;
  this.hk_1 = 0.0;
  this.ik_1 = 0.0;
  this.jk_1 = 0.0;
  this.kk_1 = 0.0;
  this.lk_1 = new Long(-1000, -1);
  this.mk_1 = 0.0;
  this.nk_1 = 0.0;
  this.ok_1 = new Long(-1000, -1);
  this.pk_1 = 0.0;
  this.qk_1 = 0.0;
  this.rk_1 = 0.0;
  this.sk_1 = 0.0;
  this.tk_1 = false;
  this.uk_1 = 0.0;
  this.vk_1 = 0.0;
  this.wk_1 = 0.0;
  this.xk_1 = new Long(-1000, -1);
  this.yk_1 = new BeatTracker();
  this.zk_1 = 0.0;
  this.al_1 = new Long(-1000, -1);
  this.bl_1 = new HardstyleFrame();
}
protoOf(HardstyleAudio).cl = function (into) {
  var tmp0 = this.zj_1.fa_1;
  // Inline function 'kotlin.comparisons.minOf' call
  var a = into.length;
  // Inline function 'kotlin.collections.copyInto' call
  var endIndex = Math.min(a, 96);
  // Inline function 'kotlin.js.unsafeCast' call
  // Inline function 'kotlin.js.asDynamic' call
  var tmp = tmp0;
  // Inline function 'kotlin.js.unsafeCast' call
  // Inline function 'kotlin.js.asDynamic' call
  arrayCopy(tmp, into, 0, 0, endIndex);
  return this.zj_1.ga_1;
};
protoOf(HardstyleAudio).na = function () {
  this.yj_1.na();
  this.zj_1.na();
  this.ak_1 = 8.0;
  this.bk_1 = 0.0;
  this.ck_1 = 0.0;
  this.dk_1 = new Long(0, 0);
  this.ek_1 = new Long(-1000, -1);
  this.fk_1 = new Long(-5000, -1);
  this.gk_1 = 0.0;
  this.hk_1 = 0.0;
  this.ik_1 = 0.0;
  this.vk_1 = 0.0;
  this.wk_1 = 0.0;
  this.xk_1 = new Long(-1000, -1);
  this.jk_1 = 0.0;
  this.kk_1 = 0.0;
  this.lk_1 = new Long(-1000, -1);
  this.mk_1 = 0.0;
  this.nk_1 = 0.0;
  this.ok_1 = new Long(-1000, -1);
  this.pk_1 = 0.0;
  this.qk_1 = 0.0;
  this.rk_1 = 0.0;
  this.sk_1 = 0.0;
  this.uk_1 = 0.0;
  this.yk_1.na();
  this.zk_1 = 0.0;
  this.al_1 = new Long(-1000, -1);
  this.bl_1 = new HardstyleFrame();
};
protoOf(HardstyleAudio).ul = function (fft, sampleRate, now) {
  if (sampleRate <= 0 || fft.length < 4)
    return new HardstyleFrame();
  this.zj_1.oa(fft, sampleRate);
  var low = 0.0;
  var bass = 0.0;
  var high = 0.0;
  var mid = 0.0;
  var snareBand = 0.0;
  var air = 0.0;
  var scr = 0.0;
  var nl = 0;
  var nb = 0;
  var nh = 0;
  var nm = 0;
  var ns = 0;
  var na = 0;
  var nsc = 0;
  var flatLog = 0.0;
  var flatSum = 0.0;
  var nf = 0;
  var centNum = 0.0;
  var centDen = 0.0;
  var voice = 0.0;
  var voiceLog = 0.0;
  var nv = 0;
  var inductionVariable = 1;
  var last = fft.length / 2 | 0;
  if (inductionVariable < last)
    do {
      var k = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var hz = k * sampleRate / fft.length;
      var tmp0 = fft[imul_0(2, k)];
      // Inline function 'kotlin.math.hypot' call
      var y = fft[imul_0(2, k) + 1 | 0];
      var magnitude = hypot(tmp0, y);
      if (2000.0 <= hz ? hz <= 12000.0 : false) {
        var tmp = flatLog;
        // Inline function 'kotlin.math.ln' call
        var x = magnitude + 1.0;
        flatLog = tmp + Math.log(x);
        flatSum = flatSum + (magnitude + 1.0);
        nf = nf + 1 | 0;
      }
      if (250.0 <= hz ? hz <= 12000.0 : false) {
        centNum = centNum + hz * magnitude;
        centDen = centDen + magnitude;
      }
      if (rangeUntil(30.0, 90.0).n8(hz)) {
        low = low + magnitude;
        nl = nl + 1 | 0;
      } else if (rangeUntil(90.0, 250.0).n8(hz)) {
        bass = bass + magnitude;
        nb = nb + 1 | 0;
      } else if (250.0 <= hz ? hz <= 8000.0 : false) {
        high = high + magnitude;
        nh = nh + 1 | 0;
      }
      if (250.0 <= hz ? hz <= 2500.0 : false) {
        mid = mid + magnitude;
        nm = nm + 1 | 0;
      }
      if (1000.0 <= hz ? hz <= 4000.0 : false) {
        snareBand = snareBand + magnitude;
        ns = ns + 1 | 0;
      }
      if (6000.0 <= hz ? hz <= 12000.0 : false) {
        air = air + magnitude;
        na = na + 1 | 0;
      }
      if (1200.0 <= hz ? hz <= 5000.0 : false) {
        scr = scr + magnitude;
        nsc = nsc + 1 | 0;
      }
      if (300.0 <= hz ? hz <= 3400.0 : false) {
        voice = voice + magnitude;
        var tmp_0 = voiceLog;
        // Inline function 'kotlin.math.ln' call
        var x_0 = 1.0 + magnitude;
        voiceLog = tmp_0 + Math.log(x_0);
        nv = nv + 1 | 0;
      }
    }
     while (inductionVariable < last);
  var tmp_1 = low;
  // Inline function 'kotlin.math.max' call
  var b = nl;
  low = tmp_1 / Math.max(1, b);
  var tmp_2 = bass;
  // Inline function 'kotlin.math.max' call
  var b_0 = nb;
  bass = tmp_2 / Math.max(1, b_0);
  var tmp_3 = high;
  // Inline function 'kotlin.math.max' call
  var b_1 = nh;
  high = tmp_3 / Math.max(1, b_1);
  var tmp_4 = mid;
  // Inline function 'kotlin.math.max' call
  var b_2 = nm;
  mid = tmp_4 / Math.max(1, b_2);
  var tmp_5 = snareBand;
  // Inline function 'kotlin.math.max' call
  var b_3 = ns;
  snareBand = tmp_5 / Math.max(1, b_3);
  var tmp_6 = air;
  // Inline function 'kotlin.math.max' call
  var b_4 = na;
  air = tmp_6 / Math.max(1, b_4);
  var tmp_7 = scr;
  // Inline function 'kotlin.math.max' call
  var b_5 = nsc;
  scr = tmp_7 / Math.max(1, b_5);
  var tmp_8 = voice;
  // Inline function 'kotlin.math.max' call
  var b_6 = nv;
  voice = tmp_8 / Math.max(1, b_6);
  var tmp_9;
  if (voice > 1.0) {
    var tmp_10 = voiceLog;
    // Inline function 'kotlin.math.max' call
    var b_7 = nv;
    // Inline function 'kotlin.math.exp' call
    var x_1 = tmp_10 / Math.max(1, b_7);
    var tmp$ret$12 = Math.exp(x_1);
    tmp_9 = coerceIn_0(1.0 - (tmp$ret$12 - 1.0) / voice, 0.0, 1.0);
  } else {
    tmp_9 = 0.0;
  }
  var tonality = tmp_9;
  var tmp0_0 = low;
  // Inline function 'kotlin.math.max' call
  var b_8 = bass;
  var value = Math.max(tmp0_0, b_8);
  var tmp_11;
  if (equalsLong(this.dk_1, new Long(0, 0))) {
    tmp_11 = 0.016;
  } else {
    // Inline function 'kotlin.Long.div' call
    var this_0 = subtract(now, this.dk_1);
    var tmp$ret$14 = toNumber(this_0) / 1000.0;
    tmp_11 = coerceIn_0(tmp$ret$14, 0.001, 0.2);
  }
  var dt = tmp_11;
  this.dk_1 = now;
  var tmp_12 = this;
  var tmp_13 = this.ak_1;
  // Inline function 'kotlin.math.exp' call
  var x_2 = -dt / 3.0;
  // Inline function 'kotlin.math.max' call
  var b_9 = tmp_13 * Math.exp(x_2);
  // Inline function 'kotlin.math.max' call
  var b_10 = Math.max(value, b_9);
  tmp_12.ak_1 = Math.max(8.0, b_10);
  var tmp_14 = this;
  var tmp_15;
  if (value > this.qk_1) {
    var tmp_16 = this.qk_1;
    var tmp_17 = value - this.qk_1;
    // Inline function 'kotlin.math.exp' call
    var x_3 = -dt / 2.0;
    tmp_15 = tmp_16 + tmp_17 * (1.0 - Math.exp(x_3));
  } else {
    var tmp_18 = this.qk_1;
    // Inline function 'kotlin.math.exp' call
    var x_4 = -dt / 25.0;
    tmp_15 = tmp_18 * Math.exp(x_4);
  }
  tmp_14.qk_1 = tmp_15;
  var tmp0_1 = this.ak_1;
  // Inline function 'kotlin.math.max' call
  var b_11 = this.qk_1 * 0.55;
  var reference = Math.max(tmp0_1, b_11);
  var norm = value < 2.0 || value < this.qk_1 * 0.1 ? 0.0 : coerceIn_0(value / (reference * 1.3), 0.0, 1.0);
  var flatWeight = nf > 0 ? coerceIn_0((flatSum / nf - 2.0) / 3.0, 0.0, 1.0) : 0.0;
  var tmp_19;
  if (flatWeight > 0.0) {
    // Inline function 'kotlin.math.exp' call
    var x_5 = flatLog / nf;
    var tmp$ret$21 = Math.exp(x_5);
    tmp_19 = coerceIn_0(tmp$ret$21 / (flatSum / nf), 0.0, 1.0) * flatWeight;
  } else {
    tmp_19 = 0.0;
  }
  var noise = tmp_19;
  var centroid = centDen > 1.0 ? centNum / centDen : 0.0;
  var onset = value > 3.0 && value > this.ck_1 * 1.12 && value > this.bk_1 * 1.15 && compare(subtract(now, this.ek_1), new Long(120, 0)) >= 0;
  if (onset) {
    var gap = toNumber(subtract(now, this.ek_1));
    if (250.0 <= gap ? gap <= 1500.0 : false)
      this.ik_1 = this.ik_1 === 0.0 ? gap : this.ik_1 * 0.85 + gap * 0.15;
    this.ek_1 = now;
  }
  var snareOnset = snareBand > 3.0 && snareBand > this.jk_1 * 1.45 && snareBand > this.kk_1 * 1.15 && compare(subtract(now, this.lk_1), new Long(90, 0)) >= 0;
  if (snareOnset)
    this.lk_1 = now;
  var vocalOnset = voice > 2.5 && tonality > 0.35 && voice > this.vk_1 * 1.3 && voice > this.wk_1 * 1.12 && !onset && !snareOnset && compare(subtract(now, this.ek_1), new Long(80, 0)) > 0 && this.bl_1.ib_1 < 0.3 && compare(subtract(now, this.xk_1), new Long(180, 0)) >= 0;
  if (vocalOnset)
    this.xk_1 = now;
  var crashOnset = air > 2.0 && air > this.mk_1 * 1.8 && air > this.nk_1 * 1.3 && compare(subtract(now, this.ok_1), new Long(400, 0)) >= 0;
  if (crashOnset)
    this.ok_1 = now;
  // Inline function 'kotlin.math.max' call
  var b_12 = value - this.ck_1;
  var flux = Math.max(0.0, b_12);
  var tmp_20;
  var tmp_21;
  if (value > 3.0) {
    // Inline function 'kotlin.math.max' call
    var b_13 = this.zk_1 * 1.6;
    tmp_21 = flux > Math.max(1.5, b_13);
  } else {
    tmp_21 = false;
  }
  if (tmp_21) {
    tmp_20 = compare(subtract(now, this.al_1), new Long(100, 0)) >= 0;
  } else {
    tmp_20 = false;
  }
  var candidate = tmp_20;
  if (candidate)
    this.al_1 = now;
  this.zk_1 = this.zk_1 * 0.9 + flux * 0.1;
  if (onset && this.yk_1.nl_1 > 0.0 && compare(this.yk_1.ol_1, new Long(0, 0)) > 0 && this.yk_1.ql_1 >= 3) {
    var phase = toNumber(modulo(subtract(now, this.yk_1.ol_1), numberToLong(this.yk_1.nl_1))) / this.yk_1.nl_1;
    var off = (0.4 <= phase ? phase <= 0.6 : false) ? 1.0 : 0.0;
    this.uk_1 = this.uk_1 * 0.92 + off * 0.08;
  }
  var beat = this.yk_1.vl(now, candidate || onset, norm > 0.3, norm > 0.55);
  var burst = onset && norm > 0.55 && this.bl_1.wa_1 < 0.35 && compare(subtract(now, this.fk_1), new Long(1800, 0)) >= 0;
  if (burst)
    this.fk_1 = now;
  this.gk_1 = accept$smooth(dt, this.gk_1, value, 0.3);
  this.hk_1 = this.hk_1 === 0.0 ? value : accept$smooth(dt, this.hk_1, value, 12.0);
  var bassPresent = this.qk_1 > 0.0 ? coerceIn_0((value / this.qk_1 - 0.45) / 0.3, 0.0, 1.0) : 0.0;
  var tmp_22 = mid;
  // Inline function 'kotlin.math.max' call
  var ratio = tmp_22 / Math.max(value, 12.0);
  var level = coerceIn_0(value / 20.0, 0.0, 1.0) * bassPresent;
  var gritNow = coerceIn_0((ratio - 0.35) / 0.5, 0.0, 1.0) * level;
  var gritFxNow = this.tk_1 ? gritNow : coerceIn_0((ratio - 0.14) / 0.16, 0.0, 1.0) * level;
  var tmp0_2 = this.ek_1;
  // Inline function 'kotlin.math.max' call
  var b_14 = this.yk_1.ol_1;
  var anchor = compare(tmp0_2, b_14) >= 0 ? tmp0_2 : b_14;
  var sinceKick = subtract(now, anchor);
  var grit = accept$held(sinceKick, dt, gritNow, this.rk_1);
  this.rk_1 = grit;
  var gritFx = accept$held(sinceKick, dt, gritFxNow, this.sk_1);
  this.sk_1 = gritFx;
  var tmp_23 = this.gk_1;
  // Inline function 'kotlin.math.max' call
  var b_15 = this.hk_1;
  var tmp$ret$26 = Math.max(4.0, b_15);
  var lift = coerceIn_0((tmp_23 / tmp$ret$26 - 1.0) / 0.8, 0.0, 1.0);
  var loudRel = this.qk_1 > 0.0 ? coerceIn_0((this.gk_1 / this.qk_1 - 0.45) / 0.45, 0.0, 1.0) : 0.0;
  var heavyTarget = accept$heavyFrom(norm, lift, loudRel, grit);
  var heavyFxTarget = accept$heavyFrom(norm, lift, loudRel, gritFx);
  var tmp_24 = this;
  var tmp_25 = accept$smooth(dt, this.bl_1.ta_1, norm, norm > this.bl_1.ta_1 ? 0.025 : 0.18);
  var tmp_26;
  if (beat) {
    tmp_26 = this.yk_1.wl() ? 0.85 : 1.0;
  } else if (onset) {
    var tmp_27 = this.bl_1.ua_1;
    // Inline function 'kotlin.math.exp' call
    var x_6 = -dt / 0.085;
    // Inline function 'kotlin.math.max' call
    var b_16 = tmp_27 * Math.exp(x_6);
    tmp_26 = Math.max(0.7, b_16);
  } else {
    var tmp_28 = this.bl_1.ua_1;
    // Inline function 'kotlin.math.exp' call
    var x_7 = -dt / 0.085;
    tmp_26 = tmp_28 * Math.exp(x_7);
  }
  var tmp_29 = tmp_26;
  var tmp_30 = this.bl_1.va_1;
  var tmp_31 = high;
  // Inline function 'kotlin.math.max' call
  var b_17 = this.ak_1;
  var tmp$ret$30 = Math.max(8.0, b_17);
  var tmp_32 = accept$smooth(dt, tmp_30, coerceIn_0(tmp_31 / tmp$ret$30, 0.0, 1.0), 0.08);
  var tmp_33 = accept$smooth(dt, this.bl_1.wa_1, norm, 0.8);
  var tmp_34;
  if (burst) {
    tmp_34 = 1.0;
  } else {
    var tmp_35 = this.bl_1.xa_1;
    // Inline function 'kotlin.math.exp' call
    var x_8 = -dt / 0.35;
    tmp_34 = tmp_35 * Math.exp(x_8);
  }
  var tmp_36 = tmp_34;
  var tmp_37 = accept$smooth(dt, this.bl_1.ya_1, burst || this.bl_1.xa_1 > 0.1 ? 0.0 : coerceIn_0((norm - this.bl_1.wa_1) / 0.35, 0.0, 1.0), 0.3);
  var tmp_38 = this.yj_1.xl(fft, sampleRate, dt);
  var tmp_39 = this.yj_1.il_1;
  var tmp_40 = accept$smooth(dt, this.bl_1.bb_1, heavyTarget, heavyTarget > this.bl_1.bb_1 ? 0.02 : 0.5);
  var tmp_41 = accept$smooth(dt, this.bl_1.cb_1, grit, grit > this.bl_1.cb_1 ? 0.02 : 0.25);
  var tmp_42 = this.yk_1.nl_1 > 0.0 ? 60000.0 / this.yk_1.nl_1 : 0.0;
  var tmp_43;
  if (snareOnset) {
    tmp_43 = 1.0;
  } else {
    var tmp_44 = this.bl_1.eb_1;
    // Inline function 'kotlin.math.exp' call
    var x_9 = -dt / 0.09;
    tmp_43 = tmp_44 * Math.exp(x_9);
  }
  var tmp_45 = tmp_43;
  var tmp_46;
  if (crashOnset) {
    tmp_46 = 1.0;
  } else {
    var tmp_47 = this.bl_1.fb_1;
    // Inline function 'kotlin.math.exp' call
    var x_10 = -dt / 0.18;
    tmp_46 = tmp_47 * Math.exp(x_10);
  }
  var tmp_48 = tmp_46;
  var tmp_49 = this.bl_1.gb_1;
  var tmp_50;
  if (value > 3.0) {
    var tmp_51 = low;
    // Inline function 'kotlin.math.max' call
    var b_18 = low + bass;
    var tmp$ret$34 = Math.max(1.0, b_18);
    tmp_50 = coerceIn_0(tmp_51 / tmp$ret$34, 0.0, 1.0);
  } else {
    tmp_50 = this.bl_1.gb_1;
  }
  var tmp_52 = accept$smooth(dt, tmp_49, tmp_50, 0.4);
  var tmp_53 = value + mid;
  // Inline function 'kotlin.run' call
  var target = scr > 3.0 && this.pk_1 > 0.0 ? coerceIn_0((scr / this.pk_1 - 1.5) / 1.2, 0.0, 1.0) : 0.0;
  var tmp_54 = accept$smooth(dt, this.bl_1.ib_1, target, target > this.bl_1.ib_1 ? 0.12 : 0.3);
  var tmp_55 = air;
  var tmp_56 = low;
  var tmp_57 = scr;
  var tmp_58 = this.yk_1.tl_1;
  var tmp_59 = this.yk_1.ol_1;
  var tmp_60 = this.yk_1.nl_1;
  var tmp_61 = this.yk_1.ql_1;
  var tmp_62 = accept$smooth(dt, this.bl_1.rb_1, noise, 0.3);
  var tmp_63 = accept$smooth(dt, this.bl_1.sb_1, centroid, 0.3);
  var tmp_64 = this.uk_1;
  // Inline function 'kotlin.run' call
  var target_0 = voice > 2.0 && this.vk_1 > 0.0 ? coerceIn_0((voice / this.vk_1 - 1.0) / 0.6, 0.0, 1.0) * coerceIn_0((tonality - 0.25) / 0.35, 0.0, 1.0) * (1.0 - this.bl_1.ib_1) : 0.0;
  var tmp_65 = accept$smooth(dt, this.bl_1.ub_1, target_0, target_0 > this.bl_1.ub_1 ? 0.08 : 0.4);
  var tmp_66;
  if (vocalOnset) {
    tmp_66 = 1.0;
  } else {
    var tmp_67 = this.bl_1.vb_1;
    // Inline function 'kotlin.math.exp' call
    var x_11 = -dt / 0.3;
    tmp_66 = tmp_67 * Math.exp(x_11);
  }
  tmp_24.bl_1 = new HardstyleFrame(tmp_25, tmp_29, tmp_32, tmp_33, tmp_36, tmp_37, tmp_38, tmp_39, tmp_40, tmp_41, tmp_42, tmp_45, tmp_48, tmp_52, tmp_53, tmp_54, value, tmp_55, tmp_56, tmp_57, tmp_58, tmp_59, tmp_60, tmp_61, tmp_62, tmp_63, tmp_64, tmp_65, tmp_66, accept$smooth(dt, this.bl_1.wb_1, gritFx, gritFx > this.bl_1.wb_1 ? 0.02 : 0.25), accept$smooth(dt, this.bl_1.xb_1, heavyFxTarget, heavyFxTarget > this.bl_1.xb_1 ? 0.02 : 0.5));
  this.bk_1 = accept$smooth(dt, this.bk_1, value, 0.5);
  this.ck_1 = value;
  this.vk_1 = this.vk_1 === 0.0 ? voice : accept$smooth(dt, this.vk_1, voice, 8.0);
  this.wk_1 = voice;
  this.pk_1 = this.pk_1 === 0.0 ? scr : accept$smooth(dt, this.pk_1, scr, 6.0);
  this.jk_1 = accept$smooth(dt, this.jk_1, snareBand, 0.6);
  this.kk_1 = snareBand;
  this.mk_1 = accept$smooth(dt, this.mk_1, air, 0.8);
  this.nk_1 = air;
  return this.bl_1;
};
function addOnset($this, now) {
  $this.jl_1[$this.ll_1] = now;
  $this.ll_1 = ($this.ll_1 + 1 | 0) % $this.jl_1.length | 0;
  var tmp = $this;
  var tmp0 = $this.kl_1 + 1 | 0;
  // Inline function 'kotlin.comparisons.minOf' call
  var b = $this.jl_1.length;
  tmp.kl_1 = Math.min(tmp0, b);
  fill_0($this.ml_1, 0.0);
  var inductionVariable = 0;
  var last = $this.kl_1;
  if (inductionVariable < last)
    $l$loop: do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var a = $this.jl_1[i];
      if (compare(subtract(now, a), new Long(6000, 0)) > 0)
        continue $l$loop;
      var inductionVariable_0 = 0;
      var last_0 = $this.kl_1;
      if (inductionVariable_0 < last_0)
        $l$loop_0: do {
          var j = inductionVariable_0;
          inductionVariable_0 = inductionVariable_0 + 1 | 0;
          var d = toNumber(subtract($this.jl_1[j], a));
          if (d <= 0.0 || d > 1600.0)
            continue $l$loop_0;
          var inductionVariable_1 = 1;
          if (inductionVariable_1 <= 3)
            $l$loop_1: do {
              var k = inductionVariable_1;
              inductionVariable_1 = inductionVariable_1 + 1 | 0;
              var p = d / k;
              if (p < 240.0 || p >= 530.0)
                continue $l$loop_1;
              var _array__4zh2yp = $this.ml_1;
              var _index_0__fvwizt = numberToInt((p - 240.0) / 10.0);
              _array__4zh2yp[_index_0__fvwizt] = _array__4zh2yp[_index_0__fvwizt] + 1.0 / k;
            }
             while (inductionVariable_1 <= 3);
        }
         while (inductionVariable_0 < last_0);
    }
     while (inductionVariable < last);
  var best = -1;
  var bestScore = 0.0;
  var inductionVariable_2 = 0;
  var last_1 = $this.ml_1.length - 1 | 0;
  if (inductionVariable_2 <= last_1)
    do {
      var b_0 = inductionVariable_2;
      inductionVariable_2 = inductionVariable_2 + 1 | 0;
      var score = addOnset$score($this, b_0);
      if (score > bestScore) {
        bestScore = score;
        best = b_0;
      }
    }
     while (inductionVariable_2 <= last_1);
  var hinted = false;
  if ($this.sl_1 > 0.0 && best >= 0) {
    // Inline function 'kotlin.math.roundToInt' call
    var this_0 = ($this.sl_1 - 245.0) / 10.0;
    var tmp$ret$1 = roundToInt(this_0);
    var hb = coerceIn_1(tmp$ret$1, 0, $this.ml_1.length - 1 | 0);
    var hBest = -1;
    var hScore = 0.0;
    var inductionVariable_3 = hb - 2 | 0;
    var last_2 = hb + 2 | 0;
    if (inductionVariable_3 <= last_2)
      do {
        var b_1 = inductionVariable_3;
        inductionVariable_3 = inductionVariable_3 + 1 | 0;
        if ((0 <= b_1 ? b_1 <= ($this.ml_1.length - 1 | 0) : false) && addOnset$score($this, b_1) > hScore) {
          hScore = addOnset$score($this, b_1);
          hBest = b_1;
        }
      }
       while (!(b_1 === last_2));
    if (hBest >= 0 && $this.kl_1 >= 6 && hScore >= 2.5 && hScore >= bestScore * 0.3) {
      best = hBest;
      // Inline function 'kotlin.comparisons.maxOf' call
      var a_0 = bestScore;
      bestScore = Math.max(a_0, 3.0);
      hinted = true;
    }
  }
  if (best >= 0 && bestScore >= 3.0) {
    if (best < 4 && !hinted) {
      var double = imul_0(best, 2) + 24 | 0;
      if (double < $this.ml_1.length && $this.ml_1[double] >= $this.ml_1[best] * 0.5)
        best = double;
    }
    var estimate = 245.0 + best * 10.0;
    $this.nl_1 = $this.nl_1 === 0.0 ? estimate : $this.nl_1 * 0.8 + estimate * 0.2;
  }
}
function addOnset$score(this$0, b) {
  var tmp = this$0.ml_1[b];
  var tmp0 = this$0.ml_1;
  // Inline function 'kotlin.collections.getOrElse' call
  var index = b - 1 | 0;
  var tmp_0;
  if (0 <= index ? index <= (tmp0.length - 1 | 0) : false) {
    tmp_0 = tmp0[index];
  } else {
    tmp_0 = 0.0;
  }
  var tmp_1 = tmp_0;
  var tmp0_0 = this$0.ml_1;
  // Inline function 'kotlin.collections.getOrElse' call
  var index_0 = b + 1 | 0;
  var tmp_2;
  if (0 <= index_0 ? index_0 <= (tmp0_0.length - 1 | 0) : false) {
    tmp_2 = tmp0_0[index_0];
  } else {
    tmp_2 = 0.0;
  }
  return tmp + 0.5 * (tmp_1 + tmp_2);
}
function BeatTracker() {
  this.jl_1 = longArray(48);
  this.kl_1 = 0;
  this.ll_1 = 0;
  this.ml_1 = new Float32Array(29);
  this.nl_1 = 0.0;
  this.ol_1 = new Long(0, 0);
  this.pl_1 = new Long(0, 0);
  this.ql_1 = 0;
  this.rl_1 = 0;
  this.sl_1 = 0.0;
  this.tl_1 = 0;
}
protoOf(BeatTracker).wl = function () {
  return this.rl_1 > 2;
};
protoOf(BeatTracker).na = function () {
  this.kl_1 = 0;
  this.ll_1 = 0;
  this.nl_1 = 0.0;
  this.ol_1 = new Long(0, 0);
  this.pl_1 = new Long(0, 0);
  this.ql_1 = 0;
  this.rl_1 = 0;
  this.tl_1 = 0;
};
protoOf(BeatTracker).vl = function (now, onset, bassPresent, strongBass) {
  var beat = false;
  if (onset) {
    addOnset(this, now);
    this.pl_1 = now;
    if (this.nl_1 > 0.0 && compare(this.ol_1, new Long(0, 0)) > 0) {
      var since = toNumber(subtract(now, this.ol_1));
      var err = (since + this.nl_1 / 2.0) % this.nl_1 - this.nl_1 / 2.0;
      // Inline function 'kotlin.math.abs' call
      if (Math.abs(err) < this.nl_1 * 0.22) {
        if (since > this.nl_1 * 0.5) {
          beat = true;
          var tmp = this;
          // Inline function 'kotlin.comparisons.minOf' call
          var a = this.ql_1 + 1 | 0;
          tmp.ql_1 = Math.min(a, 8);
          this.rl_1 = 0;
        }
        this.ol_1 = now;
      } else {
        if (this.ql_1 < 2) {
          beat = true;
          this.ol_1 = now;
        }
      }
    } else {
      beat = true;
      this.ol_1 = now;
    }
  }
  if (!beat && this.nl_1 > 0.0 && compare(this.ol_1, new Long(0, 0)) > 0 && this.ql_1 >= 3 && bassPresent && this.rl_1 < (strongBass ? 8 : 2) && toNumber(subtract(now, this.ol_1)) >= this.nl_1 - 25.0) {
    beat = true;
    this.ol_1 = add(this.ol_1, numberToLong(this.nl_1));
    if (!strongBass || (this.rl_1 % 4 | 0) === 0)
      this.ql_1 = this.ql_1 - 1 | 0;
    this.rl_1 = this.rl_1 + 1 | 0;
  }
  if (this.nl_1 > 0.0 && compare(this.ol_1, new Long(0, 0)) > 0 && toNumber(subtract(now, this.ol_1)) > this.nl_1 * 2.5)
    this.ql_1 = 0;
  if (beat) {
    this.tl_1 = this.tl_1 + 1 | 0;
  }
  return beat;
};
function get_SILENT_SPECTRUM() {
  _init_properties_HardstyleSpectrum_kt__r0hi3f();
  return SILENT_SPECTRUM;
}
var SILENT_SPECTRUM;
function accept$magnitude(lastBin, $fft, bin) {
  var tmp;
  if (1 <= bin ? bin <= lastBin : false) {
    var tmp0 = $fft[imul_0(bin, 2)];
    // Inline function 'kotlin.math.hypot' call
    var y = $fft[imul_0(bin, 2) + 1 | 0];
    tmp = hypot(tmp0, y);
  } else {
    tmp = 0.0;
  }
  return tmp;
}
function HardstyleSpectrum() {
  this.dl_1 = new Float32Array(48);
  this.el_1 = new Float32Array(48);
  this.fl_1 = new Float32Array(48);
  this.gl_1 = 8.0;
  this.hl_1 = 0.0;
  this.il_1 = 0.0;
}
protoOf(HardstyleSpectrum).na = function () {
  fill_0(this.dl_1, 0.0);
  fill_0(this.el_1, 0.0);
  fill_0(this.fl_1, 0.0);
  this.gl_1 = 8.0;
  this.hl_1 = 0.0;
  this.il_1 = 0.0;
};
protoOf(HardstyleSpectrum).xl = function (fft, sampleRate, dt) {
  var binHz = sampleRate / fft.length;
  var lastBin = (fft.length / 2 | 0) - 1 | 0;
  var inductionVariable = 0;
  var last = this.el_1.length - 1 | 0;
  if (inductionVariable <= last)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      // Inline function 'kotlin.math.pow' call
      var x = i / 47;
      var hz = 40.0 * Math.pow(100.0, x);
      var position = hz / binHz;
      // Inline function 'kotlin.math.floor' call
      var tmp$ret$1 = Math.floor(position);
      var lower = numberToInt(tmp$ret$1);
      var fraction = position - lower;
      var value = accept$magnitude(lastBin, fft, lower) * (1.0 - fraction) + accept$magnitude(lastBin, fft, lower + 1 | 0) * fraction;
      // Inline function 'kotlin.math.pow' call
      var x_0 = 0.5 / 47;
      var halfWidth = Math.pow(100.0, x_0);
      // Inline function 'kotlin.math.ceil' call
      var x_1 = hz / halfWidth / binHz;
      var tmp$ret$3 = Math.ceil(x_1);
      // Inline function 'kotlin.math.max' call
      var b = numberToInt(tmp$ret$3);
      var start = Math.max(1, b);
      // Inline function 'kotlin.math.floor' call
      var x_2 = hz * halfWidth / binHz;
      var tmp$ret$5 = Math.floor(x_2);
      // Inline function 'kotlin.math.min' call
      var b_0 = numberToInt(tmp$ret$5);
      var end = Math.min(lastBin, b_0);
      var inductionVariable_0 = start;
      if (inductionVariable_0 <= end)
        do {
          var bin = inductionVariable_0;
          inductionVariable_0 = inductionVariable_0 + 1 | 0;
          var tmp0 = value;
          // Inline function 'kotlin.math.max' call
          var b_1 = accept$magnitude(lastBin, fft, bin);
          value = Math.max(tmp0, b_1);
        }
         while (!(bin === end));
      var tmp;
      if (hz >= sampleRate / 2.0) {
        tmp = 0.0;
      } else {
        // Inline function 'kotlin.math.max' call
        var b_2 = value - 2.0;
        tmp = Math.max(0.0, b_2);
      }
      this.el_1[i] = tmp;
    }
     while (inductionVariable <= last);
  var positiveFlux = 0.0;
  var inductionVariable_1 = 32;
  if (inductionVariable_1 < 48)
    do {
      var i_0 = inductionVariable_1;
      inductionVariable_1 = inductionVariable_1 + 1 | 0;
      var tmp_0 = positiveFlux;
      // Inline function 'kotlin.math.max' call
      var b_3 = this.el_1[i_0] - this.fl_1[i_0];
      positiveFlux = tmp_0 + Math.max(0.0, b_3);
    }
     while (inductionVariable_1 < 48);
  var tmp_1 = this;
  var tmp_2 = positiveFlux / 16.0;
  // Inline function 'kotlin.math.max' call
  var b_4 = this.gl_1;
  var tmp$ret$10 = Math.max(8.0, b_4);
  tmp_1.il_1 = coerceIn_0(tmp_2 / tmp$ret$10 * 3.0, 0.0, 1.0);
  var tmp0_0 = this.el_1;
  // Inline function 'kotlin.collections.copyInto' call
  var destination = this.fl_1;
  var endIndex = tmp0_0.length;
  // Inline function 'kotlin.js.unsafeCast' call
  // Inline function 'kotlin.js.asDynamic' call
  var tmp_3 = tmp0_0;
  // Inline function 'kotlin.js.unsafeCast' call
  // Inline function 'kotlin.js.asDynamic' call
  arrayCopy(tmp_3, destination, 0, 0, endIndex);
  var tmp0_elvis_lhs = maxOrNull(this.el_1);
  var loudest = tmp0_elvis_lhs == null ? 0.0 : tmp0_elvis_lhs;
  var tmp_4 = this;
  var tmp_5;
  if (loudest > this.hl_1) {
    var tmp_6 = this.hl_1;
    var tmp_7 = loudest - this.hl_1;
    // Inline function 'kotlin.math.exp' call
    var x_3 = -dt / 2.0;
    tmp_5 = tmp_6 + tmp_7 * (1.0 - Math.exp(x_3));
  } else {
    var tmp_8 = this.hl_1;
    // Inline function 'kotlin.math.exp' call
    var x_4 = -dt / 25.0;
    tmp_5 = tmp_8 * Math.exp(x_4);
  }
  tmp_4.hl_1 = tmp_5;
  var tmp_9 = this;
  var tmp_10 = this.gl_1;
  // Inline function 'kotlin.math.exp' call
  var x_5 = -dt / 3.0;
  var tmp2 = tmp_10 * Math.exp(x_5);
  // Inline function 'kotlin.comparisons.maxOf' call
  var c = this.hl_1 * 0.55;
  // Inline function 'kotlin.math.max' call
  var b_5 = Math.max(loudest, tmp2, c);
  tmp_9.gl_1 = Math.max(8.0, b_5);
  var inductionVariable_2 = 0;
  var last_0 = this.dl_1.length - 1 | 0;
  if (inductionVariable_2 <= last_0)
    do {
      var i_1 = inductionVariable_2;
      inductionVariable_2 = inductionVariable_2 + 1 | 0;
      // Inline function 'kotlin.math.max' call
      var b_6 = i_1 - 1 | 0;
      var tmp$ret$21 = Math.max(0, b_6);
      var tmp_11 = this.el_1[tmp$ret$21] * 0.15 + this.el_1[i_1] * 0.7;
      var tmp0_1 = get_lastIndex_2(this.el_1);
      // Inline function 'kotlin.math.min' call
      var b_7 = i_1 + 1 | 0;
      var tmp$ret$22 = Math.min(tmp0_1, b_7);
      var neighbor = tmp_11 + this.el_1[tmp$ret$22] * 0.15;
      var ratio = neighbor / this.gl_1;
      // Inline function 'kotlin.math.ln' call
      var x_6 = 1.0 + 3.0 * ratio;
      var tmp_12 = Math.log(x_6);
      // Inline function 'kotlin.math.ln' call
      var tmp$ret$24 = Math.log(5.0);
      var target = coerceIn_0(tmp_12 / tmp$ret$24, 0.0, 1.0);
      var seconds = target > this.dl_1[i_1] ? 0.01 : 0.07;
      var _array__4zh2yp = this.dl_1;
      var tmp_13 = _array__4zh2yp[i_1];
      var tmp_14 = target - this.dl_1[i_1];
      // Inline function 'kotlin.math.exp' call
      var x_7 = -dt / seconds;
      _array__4zh2yp[i_1] = tmp_13 + tmp_14 * (1.0 - Math.exp(x_7));
      if (this.dl_1[i_1] < 1.0E-4) {
        this.dl_1[i_1] = 0.0;
      }
    }
     while (inductionVariable_2 <= last_0);
  return toList(this.dl_1);
};
var properties_initialized_HardstyleSpectrum_kt_p97tt3;
function _init_properties_HardstyleSpectrum_kt__r0hi3f() {
  if (!properties_initialized_HardstyleSpectrum_kt_p97tt3) {
    properties_initialized_HardstyleSpectrum_kt_p97tt3 = true;
    // Inline function 'kotlin.collections.List' call
    // Inline function 'kotlin.collections.MutableList' call
    var list = ArrayList_init_$Create$_0(48);
    // Inline function 'kotlin.repeat' call
    var inductionVariable = 0;
    if (inductionVariable < 48)
      do {
        var index = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        list.i(0.0);
      }
       while (inductionVariable < 48);
    SILENT_SPECTRUM = list;
  }
}
function step($this, nowMs, auto) {
  $this.em_1 = ($this.em_1 + 1 | 0) % 24 | 0;
  $this.am_1 = nowMs;
  $this.dm_1 = auto;
}
function KokoHakken() {
  this.yl_1 = false;
  this.zl_1 = 0;
  this.am_1 = new Long(0, -2147483648);
  this.bm_1 = 400.0;
  this.cm_1 = true;
  this.dm_1 = false;
  this.em_1 = -1;
}
protoOf(KokoHakken).fm = function (nowMs, want, kick, bpm) {
  var was = this.yl_1;
  this.yl_1 = want;
  if (!this.yl_1)
    return Unit_instance;
  var beatBpm = bpm <= 0.0 ? 0.0 : bpm < 110.0 ? bpm * 2.0 : bpm > 250.0 ? bpm / 2.0 : bpm;
  var fromBpm = beatBpm > 0.0 ? 60000.0 / beatBpm : 0.0;
  if (fromBpm > 0.0)
    this.bm_1 = coerceIn_0(fromBpm, 240.0, 600.0);
  var sinceStep = equalsLong(this.am_1, new Long(0, -2147483648)) ? 3.4028235E38 : toNumber(subtract(nowMs, this.am_1));
  var onset = this.cm_1 && kick >= 0.55;
  if (kick < 0.3)
    this.cm_1 = true;
  if (onset && sinceStep >= 240.0 * 0.8) {
    this.cm_1 = false;
    if (fromBpm <= 0.0 && !this.dm_1 && sinceStep < 600.0 * 1.5) {
      this.bm_1 = coerceIn_0(sinceStep, 240.0, 600.0);
    }
    step(this, nowMs, false);
  } else if (onset && this.dm_1) {
    this.cm_1 = false;
    this.dm_1 = false;
    this.am_1 = nowMs;
  } else if (!was || sinceStep >= this.bm_1 * 1.05) {
    step(this, nowMs, was);
  }
  var tmp0 = subtract(nowMs, this.am_1);
  // Inline function 'kotlin.Long.div' call
  var other = this.bm_1;
  var tmp$ret$0 = toNumber(tmp0) / other;
  var phase = coerceIn_0(tmp$ret$0, 0.0, 0.999);
  this.zl_1 = imul_0(this.em_1, 6) + numberToInt(phase * 6) | 0;
};
function KokoInput(now, playing, hardstyle, part, dropConfirmed, buildModel, rawKick, kick, heavy, bpm) {
  this.gm_1 = now;
  this.hm_1 = playing;
  this.im_1 = hardstyle;
  this.jm_1 = part;
  this.km_1 = dropConfirmed;
  this.lm_1 = buildModel;
  this.mm_1 = rawKick;
  this.nm_1 = kick;
  this.om_1 = heavy;
  this.pm_1 = bpm;
}
var static_init_called_5;
function static_init_5() {
  if (static_init_called_5)
    return Unit_instance;
  static_init_called_5 = true;
  Act_HIDDEN_instance = new Act('HIDDEN', 0);
  Act_GLIDE_instance = new Act('GLIDE', 1);
  Act_HAKKEN_instance = new Act('HAKKEN', 2);
  Act_OUTRO_instance = new Act('OUTRO', 3);
  Act_BOW_instance = new Act('BOW', 4);
  Act_EXIT_instance = new Act('EXIT', 5);
}
var Act_HIDDEN_instance;
var Act_GLIDE_instance;
var Act_HAKKEN_instance;
var Act_OUTRO_instance;
var Act_BOW_instance;
var Act_EXIT_instance;
function Act(name, ordinal) {
  Enum.call(this, name, ordinal);
}
function _get_ordinary__jvbqqx($this) {
  return !$this.rm_1.v9_1.equals(Phase_HIDDEN_getInstance());
}
function isDrop($this, part) {
  return part.equals(SongPart_DROP_getInstance()) || part.equals(SongPart_ANTI_CLIMAX_getInstance());
}
function listen($this, i, dt) {
  if (!i.hm_1) {
    $this.gn_1 = new Long(0, 0);
    $this.hn_1 = new Long(0, 0);
    return Unit_instance;
  }
  var drop = isDrop($this, i.jm_1);
  $this.gn_1 = !i.jm_1.equals(SongPart_BUILDUP_getInstance()) ? new Long(0, 0) : equalsLong($this.gn_1, new Long(0, 0)) ? i.gm_1 : $this.gn_1;
  $this.hn_1 = drop || i.lm_1 < 0.5 ? new Long(0, 0) : equalsLong($this.hn_1, new Long(0, 0)) ? i.gm_1 : $this.hn_1;
  if (drop)
    $this.in_1 = i.gm_1;
  if (i.mm_1 >= 0.55)
    $this.jn_1 = i.gm_1;
  $this.ln_1 = add($this.ln_1, dt);
  if (i.km_1) {
    if (equalsLong($this.mn_1, new Long(0, 0)) || compare(subtract($this.ln_1, $this.mn_1), new Long(8000, 0)) > 0) {
      $this.nn_1 = new Long(0, 0);
      $this.on_1 = false;
      $this.pn_1 = false;
    }
    $this.mn_1 = $this.ln_1;
    $this.nn_1 = add($this.nn_1, dt);
    if (!$this.on_1 && compare($this.nn_1, new Long(4000, 0)) >= 0) {
      $this.on_1 = true;
      $this.kn_1 = $this.kn_1 + 1 | 0;
    }
  }
}
function hisTurn($this, i) {
  return ((i.km_1 && $this.on_1 ? $this.kn_1 - 1 | 0 : $this.kn_1) % 2 | 0) === 0;
}
function show_0($this, i, dt) {
  var now = i.gm_1;
  var drop = isDrop($this, i.jm_1);
  if (!i.hm_1 && !$this.tm_1.equals(Act_HIDDEN_getInstance()) && !$this.tm_1.equals(Act_EXIT_getInstance())) {
    exit($this, now);
  }
  var kickStarts = drop && i.mm_1 >= 0.95;
  switch ($this.tm_1.e1_1) {
    case 0:
      var build = compare($this.gn_1, new Long(0, 0)) > 0 && compare(subtract(now, $this.gn_1), new Long(800, 0)) >= 0 || (compare($this.hn_1, new Long(0, 0)) > 0 && compare(subtract(now, $this.hn_1), new Long(1000, 0)) >= 0);
      var afterDrop = compare($this.in_1, new Long(0, 0)) > 0 && compare(subtract(now, $this.in_1), new Long(3000, 0)) < 0;
      var rested = equalsLong($this.cn_1, new Long(0, 0)) || compare(subtract(now, $this.cn_1), new Long(20000, 0)) >= 0;
      if (i.hm_1 && hisTurn($this, i) && (build && rested && !afterDrop || (i.km_1 && !$this.pn_1 && compare(subtract(now, $this.jn_1), new Long(1600, 0)) < 0))) {
        $this.um_1 = $this.qm_1.z7() ? 1 : -1;
        $this.en_1 = new Long(0, 0);
        $this.wm_1 = $this.fn_1 ? $this.xm_1 : $this.wm_1 % 176;
        $this.fn_1 = false;
        $this.an_1 = now;
        $this.dn_1 = now;
        go($this, Act_GLIDE_getInstance(), now);
      }

      break;
    case 1:
      if (kickStarts) {
        $this.dn_1 = now;
        $this.xm_1 = $this.wm_1;
        go($this, Act_HAKKEN_getInstance(), now);
      } else if (!drop && compare($this.en_1, new Long(4000, 0)) >= 0) {
        outro($this, now);
      } else if (compare(subtract(now, $this.dn_1), compare($this.gn_1, new Long(0, 0)) > 0 || compare($this.hn_1, new Long(0, 0)) > 0 ? new Long(45000, 0) : new Long(25000, 0)) >= 0) {
        exit($this, now);
      }

      break;
    case 2:
      $this.en_1 = add($this.en_1, dt);
      $this.dn_1 = now;
      if (!drop) {
        outro($this, now);
      } else {
        var tmp0 = $this.jn_1;
        // Inline function 'kotlin.math.max' call
        var b = $this.zm_1;
        var tmp$ret$0 = compare(tmp0, b) >= 0 ? tmp0 : b;
        if (compare(subtract(now, tmp$ret$0), new Long(1600, 0)) >= 0) {
          go($this, Act_GLIDE_getInstance(), now);
        }
      }

      break;
    case 3:
      if (kickStarts) {
        go($this, Act_HAKKEN_getInstance(), now);
      } else if ($this.wm_1 >= 102)
        if (compare($this.en_1, new Long(4000, 0)) >= 0 && !drop) {
          $this.fn_1 = true;
          $this.pn_1 = true;
          $this.wm_1 = 176;
          go($this, Act_BOW_getInstance(), now);
        } else {
          go($this, Act_GLIDE_getInstance(), now);
        }

      break;
    case 4:
      var frames = 18;
      var tmp = $this;
      // Inline function 'kotlin.Long.div' call

      var this_0 = subtract(now, $this.zm_1);
      var tmp$ret$1 = toNumber(this_0) / 1000.0;
      tmp.wm_1 = coerceAtMost_0(176 + tmp$ret$1 * 12.5, 194 - 1.0);
      if (compare(subtract(now, $this.zm_1), add(numberToLong(frames * 1000.0 / 12.5), new Long(800, 0))) >= 0) {
        exit($this, now);
      }

      break;
    case 5:
      if (compare(subtract(now, $this.zm_1), new Long(1200, 0)) >= 0) {
        $this.cn_1 = now;
        go($this, Act_HIDDEN_getInstance(), now);
      }

      break;
    default:
      noWhenBranchMatchedException();
      break;
  }
  $this.sm_1.fm(now, $this.tm_1.equals(Act_HAKKEN_getInstance()), i.nm_1, i.pm_1);
  var shown = slide($this, subtract(now, $this.an_1));
  switch ($this.tm_1.e1_1) {
    case 0:
      return 0.0;
    case 5:
      return $this.bn_1 * (1.0 - slide($this, subtract(now, $this.zm_1)));
    default:
      return shown;
  }
}
function outro($this, now) {
  $this.wm_1 = 52;
  go($this, Act_OUTRO_getInstance(), now);
}
function exit($this, now) {
  $this.bn_1 = slide($this, subtract(now, $this.an_1));
  go($this, Act_EXIT_getInstance(), now);
}
function go($this, next, now) {
  $this.tm_1 = next;
  $this.zm_1 = now;
}
function slide($this, ms) {
  // Inline function 'kotlin.math.pow' call
  var this_0 = 1.0 - coerceIn_0(toNumber(ms) / toNumber(new Long(1200, 0)), 0.0, 1.0);
  return 1.0 - Math.pow(this_0, 3);
}
function visit($this, i) {
  var visibility = $this.rm_1.ea(i.gm_1, i.hm_1, i.om_1);
  $this.um_1 = $this.rm_1.ba_1;
  if (i.hm_1 && isDrop($this, i.jm_1) && i.om_1 >= 0.55)
    $this.qn_1 = i.gm_1;
  $this.sm_1.fm(i.gm_1, _get_ordinary__jvbqqx($this) && i.hm_1 && isDrop($this, i.jm_1) && compare($this.qn_1, new Long(0, 0)) > 0 && compare(subtract(i.gm_1, $this.qn_1), new Long(600, 0)) <= 0, i.nm_1, i.pm_1);
  return visibility;
}
function Companion_11() {
  Companion_instance_11 = this;
  this.rn_1 = new Long(1200, 0);
}
var Companion_instance_11;
function Companion_getInstance_11() {
  if (Companion_instance_11 == null)
    new Companion_11();
  return Companion_instance_11;
}
function Act_HIDDEN_getInstance() {
  static_init_5();
  return Act_HIDDEN_instance;
}
function Act_GLIDE_getInstance() {
  static_init_5();
  return Act_GLIDE_instance;
}
function Act_HAKKEN_getInstance() {
  static_init_5();
  return Act_HAKKEN_instance;
}
function Act_OUTRO_getInstance() {
  static_init_5();
  return Act_OUTRO_instance;
}
function Act_BOW_getInstance() {
  static_init_5();
  return Act_BOW_instance;
}
function Act_EXIT_getInstance() {
  static_init_5();
  return Act_EXIT_instance;
}
function KokoShow(firstWaitMs, random) {
  Companion_getInstance_11();
  firstWaitMs = firstWaitMs === VOID ? Default_getInstance().y7(new Long(30000, 0), new Long(45000, 0)) : firstWaitMs;
  random = random === VOID ? Default_getInstance() : random;
  this.qm_1 = random;
  this.rm_1 = new DancerDirector(firstWaitMs);
  this.sm_1 = new KokoHakken();
  this.tm_1 = Act_HIDDEN_getInstance();
  this.um_1 = 1;
  this.vm_1 = 0.0;
  this.wm_1 = 0.0;
  this.xm_1 = 0.0;
  this.ym_1 = new Long(0, 0);
  this.zm_1 = new Long(0, 0);
  this.an_1 = new Long(0, 0);
  this.bn_1 = 0.0;
  this.cn_1 = new Long(0, 0);
  this.dn_1 = new Long(0, 0);
  this.en_1 = new Long(0, 0);
  this.fn_1 = false;
  this.gn_1 = new Long(0, 0);
  this.hn_1 = new Long(0, 0);
  this.in_1 = new Long(0, 0);
  this.jn_1 = new Long(0, 0);
  this.kn_1 = 0;
  this.ln_1 = new Long(1, 0);
  this.mn_1 = new Long(0, 0);
  this.nn_1 = new Long(0, 0);
  this.on_1 = false;
  this.pn_1 = false;
  this.qn_1 = new Long(0, 0);
}
protoOf(KokoShow).sn = function () {
  return !this.tm_1.equals(Act_HIDDEN_getInstance()) || _get_ordinary__jvbqqx(this);
};
protoOf(KokoShow).tn = function () {
  return !this.tm_1.equals(Act_HIDDEN_getInstance());
};
protoOf(KokoShow).un = function () {
  return this.sm_1.yl_1;
};
protoOf(KokoShow).vn = function () {
  return this.sm_1.zl_1;
};
protoOf(KokoShow).wn = function () {
  return coerceIn_1(numberToInt(this.wm_1), 0, this.tm_1.equals(Act_OUTRO_getInstance()) ? 101 : 193);
};
protoOf(KokoShow).xn = function (i) {
  var dt = equalsLong(this.ym_1, new Long(0, 0)) ? new Long(0, 0) : coerceIn(subtract(i.gm_1, this.ym_1), new Long(0, 0), new Long(500, 0));
  this.ym_1 = i.gm_1;
  listen(this, i, dt);
  var visibility = !this.tm_1.equals(Act_HIDDEN_getInstance()) || (i.im_1 && !_get_ordinary__jvbqqx(this)) ? show_0(this, i, dt) : visit(this, i);
  if (this.sn() && i.hm_1 && !this.sm_1.yl_1 && !this.tm_1.equals(Act_BOW_getInstance()) && !(this.tm_1.equals(Act_EXIT_getInstance()) && this.fn_1)) {
    var tmp = this;
    var tmp_0 = this.vm_1;
    // Inline function 'kotlin.Long.div' call
    tmp.vm_1 = tmp_0 + toNumber(dt) / 1000.0;
    var tmp_1 = this;
    var tmp_2 = this.wm_1;
    // Inline function 'kotlin.Long.div' call
    tmp_1.wm_1 = tmp_2 + toNumber(dt) / 1000.0 * 12.5;
    var end = this.tm_1.equals(Act_HIDDEN_getInstance()) ? 194 : 176;
    if (this.wm_1 >= end)
      this.wm_1 = coerceIn_0(this.wm_1 - end, 0.0, 10.0);
  }
  return visibility;
};
function get_ORB_BANDS() {
  _init_properties_OrbGeometry_kt__mo1801();
  return ORB_BANDS;
}
var ORB_BANDS;
function get_ORB_LAYERS() {
  _init_properties_OrbGeometry_kt__mo1801();
  return ORB_LAYERS;
}
var ORB_LAYERS;
function get_AURA_LAYER_SMOOTH_SOFT() {
  _init_properties_OrbGeometry_kt__mo1801();
  return AURA_LAYER_SMOOTH_SOFT;
}
var AURA_LAYER_SMOOTH_SOFT;
function get_AURA_LAYER_SMOOTH_CRISP() {
  _init_properties_OrbGeometry_kt__mo1801();
  return AURA_LAYER_SMOOTH_CRISP;
}
var AURA_LAYER_SMOOTH_CRISP;
function OrbBandSpec(fromHz, toHz, span, attackS, releaseS, share) {
  this.yn_1 = fromHz;
  this.zn_1 = toHz;
  this.ao_1 = span;
  this.bo_1 = attackS;
  this.co_1 = releaseS;
  this.do_1 = share;
}
function OrbLayerSpec(slow, smoothPasses, size, restAlpha) {
  this.eo_1 = slow;
  this.fo_1 = smoothPasses;
  this.go_1 = size;
  this.ho_1 = restAlpha;
}
var static_init_called_6;
function static_init_6() {
  if (static_init_called_6)
    return Unit_instance;
  static_init_called_6 = true;
  OrbSource_PCM_instance = new OrbSource('PCM', 0, 1.5, 5.0, 4.0);
  OrbSource_VISUALIZER_instance = new OrbSource('VISUALIZER', 1, 2.5, 12.0, 10.0);
}
var OrbSource_PCM_instance;
var OrbSource_VISUALIZER_instance;
function OrbSource(name, ordinal, noiseFloor, refFloor, openMinLevel) {
  Enum.call(this, name, ordinal);
  this.ko_1 = noiseFloor;
  this.lo_1 = refFloor;
  this.mo_1 = openMinLevel;
}
function auraLayerAlpha(layer, sharp) {
  sharp = sharp === VOID ? 1.0 : sharp;
  _init_properties_OrbGeometry_kt__mo1801();
  var tmp = auraSharp(0.5, 0.75, 0.85, sharp);
  // Inline function 'kotlin.math.pow' call
  var this_0 = auraSharp(0.6, 0.3, 0.2, sharp);
  return tmp * Math.pow(this_0, layer);
}
function auraSharp(soft, now, crisp, sharp) {
  _init_properties_OrbGeometry_kt__mo1801();
  var s = isFinite(sharp) ? coerceIn_0(sharp, 0.0, 2.0) : 1.0;
  if (s === 1.0)
    return now;
  return s < 1.0 ? soft + (now - soft) * s : now + (crisp - now) * (s - 1.0);
}
function auraBloomBlurDp(sharp) {
  sharp = sharp === VOID ? 1.0 : sharp;
  _init_properties_OrbGeometry_kt__mo1801();
  return auraSharp(9.0, 3.0, 1.5, sharp);
}
function auraBloomBackAlpha(sharp) {
  sharp = sharp === VOID ? 1.0 : sharp;
  _init_properties_OrbGeometry_kt__mo1801();
  return auraSharp(0.2, 0.1, 0.05, sharp);
}
function auraBloomBackOpen(sharp) {
  sharp = sharp === VOID ? 1.0 : sharp;
  _init_properties_OrbGeometry_kt__mo1801();
  return auraSharp(0.25, 0.12, 0.06, sharp);
}
function auraLayerColorShift(layer) {
  _init_properties_OrbGeometry_kt__mo1801();
  return imul_0(layer, 1);
}
function auraLayerDrift(layer) {
  _init_properties_OrbGeometry_kt__mo1801();
  return true && (layer % 2 | 0) === 1 ? -1.0 : 1.0;
}
function coverPulseScale(breath, kick, heavy, volume, phaseLevel) {
  _init_properties_OrbGeometry_kt__mo1801();
  return coerceIn_0(1.0 + breath * 0.05 + kick * (0.015 + heavy * 0.025) * volumeGain(volume) * (0.4 + 0.6 * phaseLevel), 1.0, 1.0899999);
}
function easeCoverKick(eased, kick, dt) {
  _init_properties_OrbGeometry_kt__mo1801();
  if (!(dt > 0.0))
    return eased;
  var tau = kick > eased ? 0.03 : 0.14;
  var tmp = kick - eased;
  // Inline function 'kotlin.math.min' call
  // Inline function 'kotlin.math.exp' call
  var x = -Math.min(dt, 0.1) / tau;
  return eased + tmp * (1.0 - Math.exp(x));
}
function sharpOf($this, soft, now, crisp) {
  return auraSharp(soft, now, crisp, $this.so_1);
}
function forgetSong($this) {
  var inductionVariable = 0;
  var last = $this.po_1;
  if (inductionVariable < last)
    do {
      var l = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      fill_0($this.gp_1[l], 0.0);
      fill_0($this.hp_1[l], 0.0);
      fill_0($this.ip_1[l], 0.0);
      $this.vp_1[l] = 0.0;
    }
     while (inductionVariable < last);
  var inductionVariable_0 = 0;
  var last_0 = $this.zo_1;
  if (inductionVariable_0 < last_0)
    do {
      var r = inductionVariable_0;
      inductionVariable_0 = inductionVariable_0 + 1 | 0;
      $this.rp_1[r] = $this.qo_1.lo_1;
      $this.sp_1[r] = 0.0;
    }
     while (inductionVariable_0 < last_0);
  $this.wp_1 = 0.0;
  $this.xp_1 = 0.0;
  $this.yp_1 = 0.0;
  $this.aq_1 = 1.0;
}
function sane($this, value) {
  return isFinite(value) ? value : 0.0;
}
function rate($this, seconds, tau) {
  var tmp;
  if (seconds > 0.0) {
    // Inline function 'kotlin.math.exp' call
    var x = -seconds / tau;
    tmp = 1.0 - Math.exp(x);
  } else {
    tmp = 0.0;
  }
  return tmp;
}
function listen_0($this, bands, dt) {
  var lastBand = bands.length - 1 | 0;
  var floors = $this.qo_1;
  fill_0($this.tp_1, 0.0);
  if (lastBand < 0) {
    fill_0($this.fp_1, 0.0);
  } else {
    var inductionVariable = 0;
    var last = $this.xo_1;
    if (inductionVariable <= last)
      do {
        var j = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var position = coerceIn_0($this.bp_1[j], 0.0, lastBand);
        var index = numberToInt(position);
        // Inline function 'kotlin.math.min' call
        var a = index + 1 | 0;
        var next = Math.min(a, lastBand);
        var heard = bands[index] + (bands[next] - bands[index]) * (position - index) - floors.ko_1;
        $this.fp_1[j] = heard > 0.0 && isFinite(heard) ? heard : 0.0;
        var tmp = $this.ap_1[j];
        var tmp0 = $this.tp_1[$this.ap_1[j]];
        // Inline function 'kotlin.math.max' call
        var b = $this.fp_1[j];
        var tmp$ret$1 = Math.max(tmp0, b);
        $this.tp_1[tmp] = tmp$ret$1;
      }
       while (!(j === last));
  }
  var total = 0.0;
  var inductionVariable_0 = 0;
  var last_0 = $this.zo_1;
  if (inductionVariable_0 < last_0)
    do {
      var r = inductionVariable_0;
      inductionVariable_0 = inductionVariable_0 + 1 | 0;
      var peak = $this.tp_1[r];
      $this.sp_1[r] = follow($this, $this.sp_1[r], peak, dt);
      var tmp0_0 = floors.lo_1;
      var tmp_0 = $this.rp_1[r];
      // Inline function 'kotlin.math.exp' call
      var x = -dt / 3.0;
      var tmp0_1 = tmp_0 * Math.exp(x);
      // Inline function 'kotlin.math.max' call
      var b_0 = $this.sp_1[r] * 0.55;
      // Inline function 'kotlin.math.max' call
      var b_1 = Math.max(tmp0_1, b_0);
      // Inline function 'kotlin.math.max' call
      var b_2 = Math.max(peak, b_1);
      var tmp$ret$5 = Math.max(tmp0_0, b_2);
      $this.rp_1[r] = tmp$ret$5;
      total = total + peak;
    }
     while (inductionVariable_0 < last_0);
  $this.xp_1 = follow($this, $this.xp_1, total, dt);
  var tmp_1 = $this;
  var tmp_2;
  if (total < floors.mo_1) {
    tmp_2 = 0.0;
  } else {
    var tmp_3 = total;
    // Inline function 'kotlin.math.max' call
    var a_0 = $this.xp_1;
    var tmp$ret$6 = Math.max(a_0, 0.001);
    tmp_2 = coerceIn_0(tmp_3 / tmp$ret$6, 0.0, 1.0);
  }
  tmp_1.yp_1 = tmp_2;
  var main = $this.gp_1[0];
  var contrast = sharpOf($this, 1.6, 2.0, 2.0);
  var levelCurve = sharpOf($this, 0.5, 0.85, 1.0);
  var bass = 0.0;
  var bassPoints = 0;
  var inductionVariable_1 = 0;
  var last_1 = $this.xo_1;
  if (inductionVariable_1 <= last_1)
    do {
      var j_0 = inductionVariable_1;
      inductionVariable_1 = inductionVariable_1 + 1 | 0;
      var r_0 = $this.ap_1[j_0];
      var peak_0 = $this.tp_1[r_0];
      var tmp_4;
      if (peak_0 > 0.0) {
        // Inline function 'kotlin.math.pow' call
        var this_0 = $this.fp_1[j_0] / peak_0;
        var tmp_5 = Math.pow(this_0, contrast);
        // Inline function 'kotlin.math.pow' call
        var this_1 = coerceIn_0(peak_0 / $this.rp_1[r_0], 0.0, 1.0);
        tmp_4 = tmp_5 * Math.pow(this_1, levelCurve);
      } else {
        tmp_4 = 0.0;
      }
      var v = tmp_4;
      if (r_0 === 0) {
        bass = bass + v;
        bassPoints = bassPoints + 1 | 0;
      }
      main[j_0] = coerceIn_0(v, 0.0, 1.0) * $this.cp_1[j_0];
    }
     while (!(j_0 === last_1));
  $this.wp_1 = bassPoints > 0 ? coerceIn_0(bass / bassPoints, 0.0, 1.0) : 0.0;
  var bottomFrom = numberToInt($this.xo_1 * (1.0 - 0.4));
  var inductionVariable_2 = bottomFrom + 1 | 0;
  var last_2 = $this.xo_1;
  if (inductionVariable_2 <= last_2)
    do {
      var j_1 = inductionVariable_2;
      inductionVariable_2 = inductionVariable_2 + 1 | 0;
      var t = (j_1 - bottomFrom | 0) / ($this.xo_1 - bottomFrom | 0);
      var ramp = t * t * (3.0 - 2.0 * t);
      var tmp0_2 = main[j_1];
      // Inline function 'kotlin.math.max' call
      var b_3 = main[$this.xo_1 - j_1 | 0] * 0.8 * ramp;
      main[j_1] = Math.max(tmp0_2, b_3);
    }
     while (!(j_1 === last_2));
  blurBy($this, main, sharpOf($this, 2, 1, 1));
  var inductionVariable_3 = 1;
  var last_3 = $this.po_1;
  if (inductionVariable_3 < last_3)
    do {
      var l = inductionVariable_3;
      inductionVariable_3 = inductionVariable_3 + 1 | 0;
      // Inline function 'kotlin.collections.copyInto' call
      var destination = $this.gp_1[l];
      var endIndex = main.length;
      // Inline function 'kotlin.js.unsafeCast' call
      // Inline function 'kotlin.js.asDynamic' call
      var tmp_6 = main;
      // Inline function 'kotlin.js.unsafeCast' call
      // Inline function 'kotlin.js.asDynamic' call
      arrayCopy(tmp_6, destination, 0, 0, endIndex);
      // Inline function 'kotlin.collections.getOrElse' call
      var this_2 = get_AURA_LAYER_SMOOTH_SOFT();
      var tmp_7;
      if (0 <= l ? l <= (this_2.length - 1 | 0) : false) {
        tmp_7 = this_2[l];
      } else {
        tmp_7 = 0;
      }
      var tmp_8 = tmp_7;
      // Inline function 'kotlin.collections.getOrElse' call
      var this_3 = get_AURA_LAYER_SMOOTH_CRISP();
      var tmp_9;
      if (0 <= l ? l <= (this_3.length - 1 | 0) : false) {
        tmp_9 = this_3[l];
      } else {
        tmp_9 = 0;
      }
      var tmp$ret$17 = tmp_9;
      var extra = sharpOf($this, tmp_8, 0.0, tmp$ret$17);
      blurBy($this, $this.gp_1[l], $this.no_1.n(l).fo_1 + extra);
    }
     while (inductionVariable_3 < last_3);
}
function follow($this, reference, value, dt) {
  var tmp;
  if (value > reference) {
    var tmp_0 = value - reference;
    // Inline function 'kotlin.math.exp' call
    var x = -dt / 2.0;
    tmp = reference + tmp_0 * (1.0 - Math.exp(x));
  } else {
    // Inline function 'kotlin.math.exp' call
    var x_0 = -dt / 25.0;
    tmp = reference * Math.exp(x_0);
  }
  return tmp;
}
function blurBy($this, values, passes) {
  var p = isFinite(passes) ? coerceIn_0(passes, 0.0, 20.0) : 0.0;
  var whole = numberToInt(p);
  // Inline function 'kotlin.repeat' call
  var inductionVariable = 0;
  if (inductionVariable < whole)
    do {
      var index = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      blur($this, values);
    }
     while (inductionVariable < whole);
  var frac = p - whole;
  if (frac > 0.001) {
    // Inline function 'kotlin.collections.copyInto' call
    var destination = $this.gq_1;
    var endIndex = values.length;
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'kotlin.js.asDynamic' call
    var tmp = values;
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'kotlin.js.asDynamic' call
    arrayCopy(tmp, destination, 0, 0, endIndex);
    blur($this, $this.gq_1);
    var inductionVariable_0 = 0;
    var last = $this.xo_1;
    if (inductionVariable_0 <= last)
      do {
        var j = inductionVariable_0;
        inductionVariable_0 = inductionVariable_0 + 1 | 0;
        var _index_0__fvwizt = j;
        values[_index_0__fvwizt] = values[_index_0__fvwizt] + ($this.gq_1[j] - values[j]) * frac;
      }
       while (!(j === last));
  }
}
function blur($this, values) {
  var previous = values[1];
  var inductionVariable = 0;
  var last = $this.xo_1;
  if (inductionVariable <= last)
    do {
      var j = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var current = values[j];
      var next = j < $this.xo_1 ? values[j + 1 | 0] : previous;
      values[j] = 0.25 * previous + 0.5 * current + 0.25 * next;
      previous = current;
    }
     while (!(j === last));
}
function smoothLevels($this, steps, h) {
  var inductionVariable = 0;
  var last = $this.po_1;
  if (inductionVariable < last)
    do {
      var l = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var slow = $this.no_1.n(l).eo_1;
      var goal = $this.gp_1[l];
      var first = $this.hp_1[l];
      var second = $this.ip_1[l];
      var sum = 0.0;
      var inductionVariable_0 = 0;
      var last_0 = $this.xo_1;
      if (inductionVariable_0 <= last_0)
        do {
          var j = inductionVariable_0;
          inductionVariable_0 = inductionVariable_0 + 1 | 0;
          var up = rate($this, h, $this.dp_1[j] * slow * 0.5);
          var down = rate($this, h, $this.ep_1[j] * slow * 0.5);
          var t = goal[j];
          var a = first[j];
          var b = second[j];
          // Inline function 'kotlin.repeat' call
          var inductionVariable_1 = 0;
          if (inductionVariable_1 < steps)
            do {
              var index = inductionVariable_1;
              inductionVariable_1 = inductionVariable_1 + 1 | 0;
              a = a + (t - a) * (t > a ? up : down);
              b = b + (a - b) * (a > b ? up : down);
            }
             while (inductionVariable_1 < steps);
          if (t === 0.0 && a < 1.0E-4) {
            a = 0.0;
            if (b < 1.0E-4)
              b = 0.0;
          }
          first[j] = a;
          second[j] = b;
          sum = sum + (j === 0 || j === $this.xo_1 ? b * 0.5 : b);
        }
         while (!(j === last_0));
      $this.vp_1[l] = coerceIn_0(sum / $this.xo_1, 0.0, 1.0);
    }
     while (inductionVariable < last);
}
function knee($this, value, cap) {
  if (cap <= 0.0)
    return 0.0;
  var from = cap * 0.75;
  var tmp;
  if (value <= from) {
    tmp = value;
  } else {
    var tmp_0 = cap - from;
    // Inline function 'kotlin.math.tanh' call
    var x = (value - from) / (cap - from);
    tmp = from + tmp_0 * tanh(x);
  }
  return tmp;
}
function outline($this, halfSide, radius) {
  var tmp;
  if (radius > 0.0) {
    // Inline function 'kotlin.math.min' call
    tmp = Math.min(radius, halfSide);
  } else {
    tmp = 0.0;
  }
  var r = tmp;
  var flat = halfSide - r;
  var arc = 3.141592653589793 / 2 * r;
  var length = 4.0 * flat + 2.0 * arc;
  var inductionVariable = 0;
  var last = $this.xo_1;
  if (inductionVariable <= last)
    $l$loop_2: do {
      var j = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var s = length * j / $this.xo_1;
      if (j === 0 || s < flat) {
        $this.np_1[j] = j === 0 ? 0.0 : s;
        $this.op_1[j] = -halfSide;
        $this.pp_1[j] = 0.0;
        $this.qp_1[j] = -1.0;
        continue $l$loop_2;
      }
      s = s - flat;
      if (s < arc && r > 0.0) {
        var a = s / r;
        // Inline function 'kotlin.math.sin' call
        var tmp$ret$1 = Math.sin(a);
        $this.pp_1[j] = tmp$ret$1;
        // Inline function 'kotlin.math.cos' call
        var tmp$ret$2 = Math.cos(a);
        $this.qp_1[j] = -tmp$ret$2;
        $this.np_1[j] = flat + r * $this.pp_1[j];
        $this.op_1[j] = -flat + r * $this.qp_1[j];
        continue $l$loop_2;
      }
      s = s - arc;
      if (s < 2.0 * flat) {
        $this.np_1[j] = halfSide;
        $this.op_1[j] = -flat + s;
        $this.pp_1[j] = 1.0;
        $this.qp_1[j] = 0.0;
        continue $l$loop_2;
      }
      s = s - 2.0 * flat;
      if (s < arc && r > 0.0 && j < $this.xo_1) {
        var a_0 = s / r;
        // Inline function 'kotlin.math.cos' call
        var tmp$ret$3 = Math.cos(a_0);
        $this.pp_1[j] = tmp$ret$3;
        // Inline function 'kotlin.math.sin' call
        var tmp$ret$4 = Math.sin(a_0);
        $this.qp_1[j] = tmp$ret$4;
        $this.np_1[j] = flat + r * $this.pp_1[j];
        $this.op_1[j] = flat + r * $this.qp_1[j];
        continue $l$loop_2;
      }
      s = s - arc;
      $this.np_1[j] = j === $this.xo_1 ? 0.0 : coerceIn_0(flat - s, 0.0, flat);
      $this.op_1[j] = halfSide;
      $this.pp_1[j] = 0.0;
      $this.qp_1[j] = 1.0;
    }
     while (!(j === last));
}
function shape_0($this, coverSide, cornerRadius, coverScale, spike, volume, heavy, step) {
  var side = coverSide > 0.0 && isFinite(coverSide) ? coverSide : 0.0;
  var scale = isFinite(coverScale) ? coerceIn_0(coverScale, 0.1, 10.0) : 1.0;
  outline($this, side * 0.5 * scale, cornerRadius * scale);
  var openAmp = 0.06 + (1.0 - 0.06) * $this.to_1;
  var drive = coerceIn_0(spike, 0.0, 2.0) * volumeGain(volume);
  var sizeMul = isFinite($this.ro_1) ? coerceIn_0($this.ro_1, 0.1, 3.0) : 1.0;
  var full = side * 0.23 * maxVolumeBoost(volume) * openAmp * sizeMul;
  var gap = side * 0.02;
  var pumpPx = side * 0.01 * $this.bq_1 * $this.to_1 * (0.4 + (1.0 - 0.4) * heavy);
  var tmp = side * 0.21;
  // Inline function 'kotlin.math.min' call
  // Inline function 'kotlin.math.max' call
  var a = tmp * Math.min(sizeMul, 1.5) - gap;
  var ceiling = Math.max(a, 0.0);
  $this.vo_1 = gap + ceiling;
  var resized = !(side === $this.dq_1);
  $this.dq_1 = side;
  var furthest = side * 0.7 * step;
  var inductionVariable = 0;
  if (inductionVariable < 128)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var j = i <= $this.xo_1 ? i : 128 - i | 0;
      $this.mp_1[imul_0(i, 2)] = i <= $this.xo_1 ? $this.np_1[j] : -$this.np_1[j];
      $this.mp_1[imul_0(i, 2) + 1 | 0] = $this.op_1[j];
    }
     while (inductionVariable < 128);
  var inductionVariable_0 = 0;
  var last = $this.po_1;
  if (inductionVariable_0 < last)
    do {
      var l = inductionVariable_0;
      inductionVariable_0 = inductionVariable_0 + 1 | 0;
      var size = $this.no_1.n(l).go_1;
      var off = $this.jp_1[l];
      var level = $this.ip_1[l];
      var p = $this.kp_1[l];
      var inductionVariable_1 = 0;
      var last_0 = $this.xo_1;
      if (inductionVariable_1 <= last_0)
        do {
          var j_0 = inductionVariable_1;
          inductionVariable_1 = inductionVariable_1 + 1 | 0;
          var v = level[j_0];
          var wanted = gap + knee($this, (v * (1.0 + 0.2 * heavy * v) * drive * full + pumpPx) * size, ceiling);
          var o = resized ? wanted : coerceIn_0(off[j_0] + coerceIn_0(wanted - off[j_0], -furthest, furthest), gap, gap + ceiling);
          off[j_0] = o;
          var x = $this.np_1[j_0] + $this.pp_1[j_0] * o;
          var y = $this.op_1[j_0] + $this.qp_1[j_0] * o;
          p[imul_0(j_0, 2)] = x;
          p[imul_0(j_0, 2) + 1 | 0] = y;
          if (1 <= j_0 ? j_0 < $this.xo_1 : false) {
            var m = 128 - j_0 | 0;
            p[imul_0(m, 2)] = -x;
            p[imul_0(m, 2) + 1 | 0] = y;
          }
        }
         while (!(j_0 === last_0));
      var c = $this.lp_1[l];
      var tension = sharpOf($this, 0.16, 0.09, 0.06);
      var inductionVariable_2 = 0;
      if (inductionVariable_2 < 128)
        do {
          var i_0 = inductionVariable_2;
          inductionVariable_2 = inductionVariable_2 + 1 | 0;
          var i0 = imul_0(((i_0 + 128 | 0) - 1 | 0) % 128 | 0, 2);
          var i1 = imul_0(i_0, 2);
          var i2 = imul_0((i_0 + 1 | 0) % 128 | 0, 2);
          var i3 = imul_0((i_0 + 2 | 0) % 128 | 0, 2);
          var o_0 = imul_0(i_0, 6);
          c[o_0] = p[i1] + (p[i2] - p[i0]) * tension;
          c[o_0 + 1 | 0] = p[i1 + 1 | 0] + (p[i2 + 1 | 0] - p[i0 + 1 | 0]) * tension;
          c[o_0 + 2 | 0] = p[i2] - (p[i3] - p[i1]) * tension;
          c[o_0 + 3 | 0] = p[i2 + 1 | 0] - (p[i3 + 1 | 0] - p[i1 + 1 | 0]) * tension;
          c[o_0 + 4 | 0] = p[i2];
          c[o_0 + 5 | 0] = p[i2 + 1 | 0];
        }
         while (inductionVariable_2 < 128);
    }
     while (inductionVariable_0 < last);
}
function OrbGeometry(layers, ranges) {
  layers = layers === VOID ? get_ORB_LAYERS() : layers;
  ranges = ranges === VOID ? get_ORB_BANDS() : ranges;
  this.no_1 = layers;
  this.oo_1 = ranges;
  this.po_1 = this.no_1.m();
  this.qo_1 = OrbSource_PCM_getInstance();
  this.ro_1 = 1.0;
  this.so_1 = 1.0;
  this.to_1 = 0.0;
  this.uo_1 = 0.25;
  this.vo_1 = 0.0;
  this.wo_1 = 0.0;
  this.xo_1 = 64;
  this.yo_1 = this.xo_1 + 1 | 0;
  this.zo_1 = this.oo_1.m();
  this.ap_1 = new Int32Array(this.yo_1);
  this.bp_1 = new Float32Array(this.yo_1);
  this.cp_1 = new Float32Array(this.yo_1);
  this.dp_1 = new Float32Array(this.yo_1);
  this.ep_1 = new Float32Array(this.yo_1);
  this.fp_1 = new Float32Array(this.yo_1);
  var tmp = this;
  var tmp_0 = 0;
  var tmp_1 = this.po_1;
  // Inline function 'kotlin.arrayOfNulls' call
  var tmp_2 = Array(tmp_1);
  while (tmp_0 < tmp_1) {
    tmp_2[tmp_0] = new Float32Array(this.yo_1);
    tmp_0 = tmp_0 + 1 | 0;
  }
  tmp.gp_1 = tmp_2;
  var tmp_3 = this;
  var tmp_4 = 0;
  var tmp_5 = this.po_1;
  // Inline function 'kotlin.arrayOfNulls' call
  var tmp_6 = Array(tmp_5);
  while (tmp_4 < tmp_5) {
    tmp_6[tmp_4] = new Float32Array(this.yo_1);
    tmp_4 = tmp_4 + 1 | 0;
  }
  tmp_3.hp_1 = tmp_6;
  var tmp_7 = this;
  var tmp_8 = 0;
  var tmp_9 = this.po_1;
  // Inline function 'kotlin.arrayOfNulls' call
  var tmp_10 = Array(tmp_9);
  while (tmp_8 < tmp_9) {
    tmp_10[tmp_8] = new Float32Array(this.yo_1);
    tmp_8 = tmp_8 + 1 | 0;
  }
  tmp_7.ip_1 = tmp_10;
  var tmp_11 = this;
  var tmp_12 = 0;
  var tmp_13 = this.po_1;
  // Inline function 'kotlin.arrayOfNulls' call
  var tmp_14 = Array(tmp_13);
  while (tmp_12 < tmp_13) {
    tmp_14[tmp_12] = new Float32Array(this.yo_1);
    tmp_12 = tmp_12 + 1 | 0;
  }
  tmp_11.jp_1 = tmp_14;
  var tmp_15 = this;
  var tmp_16 = 0;
  var tmp_17 = this.po_1;
  // Inline function 'kotlin.arrayOfNulls' call
  var tmp_18 = Array(tmp_17);
  while (tmp_16 < tmp_17) {
    tmp_18[tmp_16] = new Float32Array(256);
    tmp_16 = tmp_16 + 1 | 0;
  }
  tmp_15.kp_1 = tmp_18;
  var tmp_19 = this;
  var tmp_20 = 0;
  var tmp_21 = this.po_1;
  // Inline function 'kotlin.arrayOfNulls' call
  var tmp_22 = Array(tmp_21);
  while (tmp_20 < tmp_21) {
    tmp_22[tmp_20] = new Float32Array(768);
    tmp_20 = tmp_20 + 1 | 0;
  }
  tmp_19.lp_1 = tmp_22;
  this.mp_1 = new Float32Array(256);
  this.np_1 = new Float32Array(this.yo_1);
  this.op_1 = new Float32Array(this.yo_1);
  this.pp_1 = new Float32Array(this.yo_1);
  this.qp_1 = new Float32Array(this.yo_1);
  var tmp_23 = this;
  var tmp_24 = 0;
  var tmp_25 = this.zo_1;
  var tmp_26 = new Float32Array(tmp_25);
  while (tmp_24 < tmp_25) {
    tmp_26[tmp_24] = 5.0;
    tmp_24 = tmp_24 + 1 | 0;
  }
  tmp_23.rp_1 = tmp_26;
  this.sp_1 = new Float32Array(this.zo_1);
  this.tp_1 = new Float32Array(this.zo_1);
  var tmp_27 = this;
  var tmp_28 = 0;
  var tmp_29 = this.po_1;
  var tmp_30 = new Float32Array(tmp_29);
  while (tmp_28 < tmp_29) {
    var tmp_31 = tmp_28;
    tmp_30[tmp_31] = this.no_1.n(tmp_31).ho_1;
    tmp_28 = tmp_28 + 1 | 0;
  }
  tmp_27.up_1 = tmp_30;
  this.vp_1 = new Float32Array(this.po_1);
  this.wp_1 = 0.0;
  this.xp_1 = 0.0;
  this.yp_1 = 0.0;
  this.zp_1 = -2147483648;
  this.aq_1 = 1.0;
  this.bq_1 = 0.0;
  this.cq_1 = 0.0;
  this.dq_1 = 0.0;
  this.eq_1 = 0.0;
  this.fq_1 = 0.0;
  // Inline function 'kotlin.collections.sumOf' call
  var sum = 0;
  var _iterator__ex2g4s = this.oo_1.j();
  while (_iterator__ex2g4s.k()) {
    var element = _iterator__ex2g4s.l();
    var tmp_32 = sum;
    sum = tmp_32 + element.ao_1;
  }
  var total = sum;
  var r = 0;
  var start = 0.0;
  var inductionVariable = 0;
  var last = this.xo_1;
  if (inductionVariable <= last)
    do {
      var j = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var t = j / this.xo_1 * total;
      while (r < (this.zo_1 - 1 | 0) && t >= start + this.oo_1.n(r).ao_1) {
        start = start + this.oo_1.n(r).ao_1;
        r = r + 1 | 0;
      }
      var within = coerceIn_0((t - start) / this.oo_1.n(r).ao_1, 0.0, 1.0);
      var from = displayBandAt(this.oo_1.n(r).yn_1);
      var to = displayBandAt(this.oo_1.n(r).zn_1);
      this.ap_1[j] = r;
      this.bp_1[j] = from + (to - from) * within;
      var rise = r === 0 ? coerceIn_0(within / 0.35, 0.0, 1.0) : 1.0;
      this.cp_1[j] = this.oo_1.n(r).do_1 * (0.55 + (1.0 - 0.55) * rise * rise * (3.0 - 2.0 * rise));
      this.dp_1[j] = this.oo_1.n(r).bo_1;
      this.ep_1[j] = this.oo_1.n(r).co_1;
    }
     while (!(j === last));
  this.gq_1 = new Float32Array(this.yo_1);
}
protoOf(OrbGeometry).hq = function () {
  forgetSong(this);
  this.fq_1 = this.to_1;
  this.eq_1 = this.to_1 > 0.0 ? 1.0 : 0.0;
};
protoOf(OrbGeometry).iq = function (dt, playing, bands, bandsVersion, side, cornerRadius, coverScale, phaseLevel, spike, volume, heavy, kick, pulse) {
  var tmp;
  if (dt > 0.0) {
    // Inline function 'kotlin.math.min' call
    tmp = Math.min(dt, 5.0);
  } else {
    tmp = 0.0;
  }
  var elapsed = tmp;
  var tmp_0 = this;
  // Inline function 'kotlin.math.min' call
  var a = this.aq_1 + elapsed;
  tmp_0.aq_1 = Math.min(a, 10.0);
  if (!(bandsVersion === this.zp_1)) {
    this.zp_1 = bandsVersion;
    if (playing) {
      listen_0(this, bands, coerceIn_0(this.aq_1, 0.001, 0.2));
    }
    this.aq_1 = 0.0;
  }
  var live = playing && this.aq_1 < 1.0;
  if (!live) {
    var inductionVariable = 0;
    var last = this.po_1;
    if (inductionVariable < last)
      do {
        var l = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        fill_0(this.gp_1[l], 0.0);
      }
       while (inductionVariable < last);
    this.yp_1 = 0.0;
    this.wp_1 = 0.0;
  }
  // Inline function 'kotlin.math.min' call
  var step = Math.min(elapsed, 0.05);
  var tmp_1;
  if (step > 0.0) {
    // Inline function 'kotlin.math.ceil' call
    var x = step / 0.008333334 - 0.01;
    var tmp$ret$3 = Math.ceil(x);
    // Inline function 'kotlin.math.max' call
    var b = numberToInt(tmp$ret$3);
    tmp_1 = Math.max(1, b);
  } else {
    tmp_1 = 0;
  }
  var steps = tmp_1;
  var h = steps > 0 ? step / steps : 0.0;
  smoothLevels(this, steps, h);
  var tmp_2;
  if (live) {
    tmp_2 = coerceIn_0(sane(this, pulse == null ? kick : pulse), 0.0, 1.0);
  } else {
    tmp_2 = 0.0;
  }
  var pumpGoal = tmp_2;
  var pumpUp = rate(this, h, 0.05);
  var pumpDown = rate(this, h, 0.18);
  // Inline function 'kotlin.repeat' call
  var inductionVariable_0 = 0;
  if (inductionVariable_0 < steps)
    do {
      var index = inductionVariable_0;
      inductionVariable_0 = inductionVariable_0 + 1 | 0;
      this.bq_1 = this.bq_1 + (pumpGoal - this.bq_1) * (pumpGoal > this.bq_1 ? pumpUp : pumpDown);
    }
     while (inductionVariable_0 < steps);
  if (pumpGoal === 0.0 && this.bq_1 < 5.0E-4)
    this.bq_1 = 0.0;
  var phaseOpen = 0.35 + (1.0 - 0.35) * coerceIn_0((sane(this, phaseLevel) - 0.4) / 0.5, 0.0, 1.0);
  var loudOpen = coerceIn_0((this.yp_1 - 0.12) / 0.45, 0.0, 1.0);
  var openGoal = playing ? phaseOpen * loudOpen : 0.0;
  this.to_1 = this.to_1 + (openGoal - this.to_1) * rate(this, step, openGoal > this.to_1 ? 1.5 : 3.0);
  if (openGoal === 0.0 && this.to_1 < 5.0E-4)
    this.to_1 = 0.0;
  if (this.eq_1 > 0.0) {
    var tmp_3 = this;
    // Inline function 'kotlin.math.max' call
    var b_0 = this.eq_1 - elapsed / 0.9;
    tmp_3.eq_1 = Math.max(0.0, b_0);
    var cap = this.fq_1 * this.eq_1 * this.eq_1 * (3.0 - 2.0 * this.eq_1);
    if (this.to_1 > cap)
      this.to_1 = cap;
  }
  var bassGoal = coerceAtMost_0(this.wp_1 * 1.5, 1.0);
  this.cq_1 = this.cq_1 + (bassGoal - this.cq_1) * rate(this, step, bassGoal > this.cq_1 ? 0.08 : 0.35);
  this.uo_1 = coerceIn_0(0.25 + (1.0 - 0.25) * this.cq_1 * (0.3 + 0.7 * this.to_1), 0.0, 1.0);
  var inductionVariable_1 = 0;
  var last_0 = this.po_1;
  if (inductionVariable_1 < last_0)
    do {
      var l_0 = inductionVariable_1;
      inductionVariable_1 = inductionVariable_1 + 1 | 0;
      this.up_1[l_0] = this.no_1.n(l_0).ho_1 + (1.0 - this.no_1.n(l_0).ho_1) * this.to_1;
    }
     while (inductionVariable_1 < last_0);
  this.wo_1 = (this.wo_1 + elapsed / 50.0) % 1.0;
  shape_0(this, side, cornerRadius, coverScale, sane(this, spike), sane(this, volume), coerceIn_0(sane(this, heavy), 0.0, 1.0), step);
};
protoOf(OrbGeometry).jq = function (layer) {
  return this.kp_1[layer];
};
protoOf(OrbGeometry).kq = function (layer) {
  return this.lp_1[layer];
};
protoOf(OrbGeometry).lq = function (layer) {
  return this.up_1[layer];
};
function OrbSource_PCM_getInstance() {
  static_init_6();
  return OrbSource_PCM_instance;
}
var properties_initialized_OrbGeometry_kt_y663nl;
function _init_properties_OrbGeometry_kt__mo1801() {
  if (!properties_initialized_OrbGeometry_kt_y663nl) {
    properties_initialized_OrbGeometry_kt_y663nl = true;
    ORB_BANDS = listOf_0([new OrbBandSpec(45.0, 120.0, 0.24, 0.065, 0.25, 1.0), new OrbBandSpec(120.0, 500.0, 0.28, 0.055, 0.22, 0.8), new OrbBandSpec(500.0, 2500.0, 0.27, 0.045, 0.19, 0.6), new OrbBandSpec(2500.0, 10000.0, 0.21, 0.04, 0.16, 0.45)]);
    ORB_LAYERS = listOf_0([new OrbLayerSpec(1.0, 0, 1.0, 0.55), new OrbLayerSpec(1.7, 1, 1.22, 0.3), new OrbLayerSpec(2.8, 3, 1.42, 0.15)]);
    // Inline function 'kotlin.intArrayOf' call
    AURA_LAYER_SMOOTH_SOFT = new Int32Array([0, 2, 4]);
    // Inline function 'kotlin.intArrayOf' call
    AURA_LAYER_SMOOTH_CRISP = new Int32Array([0, 0, -1]);
  }
}
var static_init_called_7;
function static_init_7() {
  if (static_init_called_7)
    return Unit_instance;
  static_init_called_7 = true;
  PartyFx_WAVE_STRENGTH_instance = new PartyFx('WAVE_STRENGTH', 0, 'bolger_styrke', 0.0, 2.0, false, 0.0);
  PartyFx_WAVE_WIDTH_instance = new PartyFx('WAVE_WIDTH', 1, 'bolger_bredde', 0.5, 2.0, true);
  PartyFx_WAVE_OFTEN_instance = new PartyFx('WAVE_OFTEN', 2, 'bolger_ofte', 0.5, 2.0, true);
  PartyFx_SHAKE_instance = new PartyFx('SHAKE', 3, 'risting', 0.0, 2.0, false);
  PartyFx_STROBE_instance = new PartyFx('STROBE', 4, 'strobe', 0.0, 2.0, false);
  PartyFx_FLASHES_instance = new PartyFx('FLASHES', 5, 'blink', 0.0, 2.0, false);
  PartyFx_AURA_SIZE_instance = new PartyFx('AURA_SIZE', 6, 'aura_utslag', 0.5, 1.5, false);
  PartyFx_AURA_SHARP_instance = new PartyFx('AURA_SHARP', 7, 'aura_skarphet', 0.0, 2.0, false);
  if (Companion_instance_12 == null) {
    Companion_instance;
    new Companion_12();
  }
}
var PartyFx_WAVE_STRENGTH_instance;
var PartyFx_WAVE_WIDTH_instance;
var PartyFx_WAVE_OFTEN_instance;
var PartyFx_SHAKE_instance;
var PartyFx_STROBE_instance;
var PartyFx_FLASHES_instance;
var PartyFx_AURA_SIZE_instance;
var PartyFx_AURA_SHARP_instance;
function Companion_12() {
}
protoOf(Companion_12).mq = function (key) {
  var tmp0 = get_entries_1();
  var tmp$ret$0;
  $l$block: {
    // Inline function 'kotlin.collections.firstOrNull' call
    var _iterator__ex2g4s = tmp0.j();
    while (_iterator__ex2g4s.k()) {
      var element = _iterator__ex2g4s.l();
      if (element.pq_1 === key) {
        tmp$ret$0 = element;
        break $l$block;
      }
    }
    tmp$ret$0 = null;
  }
  return tmp$ret$0;
};
var Companion_instance_12;
function Companion_getInstance_12() {
  return Companion_instance_12;
}
function values_1() {
  static_init_7();
  return [PartyFx_WAVE_STRENGTH_getInstance(), PartyFx_WAVE_WIDTH_getInstance(), PartyFx_WAVE_OFTEN_getInstance(), PartyFx_SHAKE_getInstance(), PartyFx_STROBE_getInstance(), PartyFx_FLASHES_getInstance(), PartyFx_AURA_SIZE_getInstance(), PartyFx_AURA_SHARP_getInstance()];
}
function get_entries_1() {
  static_init_7();
  if ($ENTRIES_1 == null)
    $ENTRIES_1 = enumEntries(values_1());
  return $ENTRIES_1;
}
var $ENTRIES_1;
function PartyFx(name, ordinal, key, min, max, log, default_0) {
  default_0 = default_0 === VOID ? 1.0 : default_0;
  Enum.call(this, name, ordinal);
  this.pq_1 = key;
  this.qq_1 = min;
  this.rq_1 = max;
  this.sq_1 = log;
  this.tq_1 = default_0;
}
protoOf(PartyFx).uq = function (value) {
  return isNaN_1(value) ? this.tq_1 : coerceIn_0(value, this.qq_1, this.rq_1);
};
protoOf(PartyFx).vq = function (position) {
  var p = isNaN_1(position) ? 0.5 : coerceIn_0(position, 0.0, 1.0);
  // Inline function 'kotlin.math.abs' call
  var x = p - 0.5;
  if (Math.abs(x) < 0.03)
    return 1.0;
  var tmp;
  if (this.sq_1) {
    // Inline function 'kotlin.math.pow' call
    var this_0 = this.rq_1 / this.qq_1;
    var tmp$ret$1 = Math.pow(this_0, p);
    tmp = this.qq_1 * tmp$ret$1;
  } else {
    tmp = this.qq_1 + (this.rq_1 - this.qq_1) * p;
  }
  return this.uq(tmp);
};
protoOf(PartyFx).wq = function (value) {
  var v = this.uq(value);
  var tmp;
  if (this.sq_1) {
    // Inline function 'kotlin.math.ln' call
    var x = v / this.qq_1;
    var tmp_0 = Math.log(x);
    // Inline function 'kotlin.math.ln' call
    var x_0 = this.rq_1 / this.qq_1;
    tmp = tmp_0 / Math.log(x_0);
  } else {
    tmp = (v - this.qq_1) / (this.rq_1 - this.qq_1);
  }
  return coerceIn_0(tmp, 0.0, 1.0);
};
function partyFxText(value, fx) {
  fx = fx === VOID ? null : fx;
  if (value <= 0.0)
    return equals(fx, PartyFx_AURA_SHARP_getInstance()) ? 'Myk' : 'Av';
  // Inline function 'kotlin.math.round' call
  var x = value * 10.0;
  var tmp$ret$0 = round(x);
  var tenths = numberToInt(tmp$ret$0);
  return (tenths % 10 | 0) === 0 ? '' + (tenths / 10 | 0) + '\xD7' : '' + (tenths / 10 | 0) + ',' + (tenths % 10 | 0) + '\xD7';
}
function PartySettings() {
  var tmp = this;
  var tmp_0 = 0;
  var tmp_1 = get_entries_1().m();
  var tmp_2 = new Float32Array(tmp_1);
  while (tmp_0 < tmp_1) {
    var tmp_3 = tmp_0;
    tmp_2[tmp_3] = get_entries_1().n(tmp_3).tq_1;
    tmp_0 = tmp_0 + 1 | 0;
  }
  tmp.xq_1 = tmp_2;
}
protoOf(PartySettings).yq = function (fx) {
  return this.xq_1[fx.e1_1];
};
protoOf(PartySettings).zq = function (fx, value) {
  this.xq_1[fx.e1_1] = fx.uq(value);
};
protoOf(PartySettings).na = function () {
  // Inline function 'kotlin.collections.forEach' call
  var _iterator__ex2g4s = get_entries_1().j();
  while (_iterator__ex2g4s.k()) {
    var element = _iterator__ex2g4s.l();
    this.xq_1[element.e1_1] = element.tq_1;
  }
};
protoOf(PartySettings).ar = function () {
  return 0.5 * this.yq(PartyFx_WAVE_STRENGTH_getInstance());
};
protoOf(PartySettings).br = function () {
  return 0.04 * this.yq(PartyFx_WAVE_WIDTH_getInstance());
};
protoOf(PartySettings).cr = function () {
  return 0.15 * this.yq(PartyFx_WAVE_WIDTH_getInstance());
};
protoOf(PartySettings).dr = function () {
  var tmp0 = new Long(400, 0);
  // Inline function 'kotlin.Long.div' call
  var other = this.yq(PartyFx_WAVE_OFTEN_getInstance());
  // Inline function 'kotlin.math.roundToLong' call
  var this_0 = toNumber(tmp0) / other;
  return roundToLong(this_0);
};
protoOf(PartySettings).er = function () {
  return this.yq(PartyFx_SHAKE_getInstance());
};
protoOf(PartySettings).fr = function () {
  return this.yq(PartyFx_STROBE_getInstance());
};
protoOf(PartySettings).gr = function () {
  return this.yq(PartyFx_FLASHES_getInstance());
};
protoOf(PartySettings).hr = function () {
  return this.yq(PartyFx_AURA_SIZE_getInstance());
};
protoOf(PartySettings).ir = function () {
  return this.yq(PartyFx_AURA_SHARP_getInstance());
};
function PartyFx_WAVE_STRENGTH_getInstance() {
  static_init_7();
  return PartyFx_WAVE_STRENGTH_instance;
}
function PartyFx_WAVE_WIDTH_getInstance() {
  static_init_7();
  return PartyFx_WAVE_WIDTH_instance;
}
function PartyFx_WAVE_OFTEN_getInstance() {
  static_init_7();
  return PartyFx_WAVE_OFTEN_instance;
}
function PartyFx_SHAKE_getInstance() {
  static_init_7();
  return PartyFx_SHAKE_instance;
}
function PartyFx_STROBE_getInstance() {
  static_init_7();
  return PartyFx_STROBE_instance;
}
function PartyFx_FLASHES_getInstance() {
  static_init_7();
  return PartyFx_FLASHES_instance;
}
function PartyFx_AURA_SIZE_getInstance() {
  static_init_7();
  return PartyFx_AURA_SIZE_instance;
}
function PartyFx_AURA_SHARP_getInstance() {
  static_init_7();
  return PartyFx_AURA_SHARP_instance;
}
function fft($this, re, im) {
  var n = re.length;
  var j = 0;
  var inductionVariable = 1;
  if (inductionVariable < n)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var bit = n >> 1;
      while (!((j & bit) === 0)) {
        j = j ^ bit;
        bit = bit >> 1;
      }
      j = j ^ bit;
      if (i < j) {
        var t = re[i];
        re[i] = re[j];
        re[j] = t;
        t = im[i];
        im[i] = im[j];
        im[j] = t;
      }
    }
     while (inductionVariable < n);
  var len = 2;
  while (len <= n) {
    var ang = -2.0 * 3.141592653589793 / len;
    // Inline function 'kotlin.math.cos' call
    var wr = Math.cos(ang);
    // Inline function 'kotlin.math.sin' call
    var wi = Math.sin(ang);
    var i_0 = 0;
    while (i_0 < n) {
      var cr = 1.0;
      var ci = 0.0;
      var inductionVariable_0 = 0;
      var last = len / 2 | 0;
      if (inductionVariable_0 < last)
        do {
          var k = inductionVariable_0;
          inductionVariable_0 = inductionVariable_0 + 1 | 0;
          var ar = re[(i_0 + k | 0) + (len / 2 | 0) | 0] * cr - im[(i_0 + k | 0) + (len / 2 | 0) | 0] * ci;
          var ai = re[(i_0 + k | 0) + (len / 2 | 0) | 0] * ci + im[(i_0 + k | 0) + (len / 2 | 0) | 0] * cr;
          re[(i_0 + k | 0) + (len / 2 | 0) | 0] = re[i_0 + k | 0] - ar;
          im[(i_0 + k | 0) + (len / 2 | 0) | 0] = im[i_0 + k | 0] - ai;
          var _index_0__fvwizt = i_0 + k | 0;
          re[_index_0__fvwizt] = re[_index_0__fvwizt] + ar;
          var _index_0__fvwizt_0 = i_0 + k | 0;
          im[_index_0__fvwizt_0] = im[_index_0__fvwizt_0] + ai;
          var ncr = cr * wr - ci * wi;
          ci = cr * wi + ci * wr;
          cr = ncr;
        }
         while (inductionVariable_0 < last);
      i_0 = i_0 + len | 0;
    }
    len = len << 1;
  }
}
function push$b(scale, v) {
  // Inline function 'kotlin.math.roundToInt' call
  var this_0 = v * scale;
  var tmp$ret$0 = roundToInt(this_0);
  return toByte(coerceIn_1(tmp$ret$0, -128, 127));
}
function PcmFft(size) {
  this.jr_1 = size;
  this.kr_1 = this.jr_1 / 2 | 0;
  var tmp = this;
  var tmp_0 = 0;
  var tmp_1 = this.jr_1;
  var tmp_2 = new Float32Array(tmp_1);
  while (tmp_0 < tmp_1) {
    var tmp_3 = tmp_0;
    // Inline function 'kotlin.math.cos' call
    var x = 2.0 * 3.141592653589793 * tmp_3 / (this.jr_1 - 1 | 0);
    tmp_2[tmp_3] = 0.5 - 0.5 * Math.cos(x);
    tmp_0 = tmp_0 + 1 | 0;
  }
  tmp.lr_1 = tmp_2;
  this.mr_1 = new Float32Array(this.jr_1);
  this.nr_1 = new Float32Array(this.jr_1);
  this.or_1 = new Float32Array(this.jr_1);
  this.pr_1 = new Int8Array(this.jr_1);
  this.qr_1 = 1.0;
}
protoOf(PcmFft).rr = function (samples, rateHz) {
  var tmp0 = this.mr_1;
  var tmp2 = this.mr_1;
  var tmp6 = this.kr_1;
  // Inline function 'kotlin.collections.copyInto' call
  var endIndex = this.jr_1;
  // Inline function 'kotlin.js.unsafeCast' call
  // Inline function 'kotlin.js.asDynamic' call
  var tmp = tmp0;
  // Inline function 'kotlin.js.unsafeCast' call
  // Inline function 'kotlin.js.asDynamic' call
  arrayCopy(tmp, tmp2, 0, tmp6, endIndex);
  var inductionVariable = 0;
  var last = this.kr_1;
  if (inductionVariable < last)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      this.mr_1[(this.jr_1 - this.kr_1 | 0) + i | 0] = samples[i];
    }
     while (inductionVariable < last);
  var inductionVariable_0 = 0;
  var last_0 = this.jr_1;
  if (inductionVariable_0 < last_0)
    do {
      var i_0 = inductionVariable_0;
      inductionVariable_0 = inductionVariable_0 + 1 | 0;
      this.nr_1[i_0] = this.mr_1[i_0] * this.lr_1[i_0];
      this.or_1[i_0] = 0.0;
    }
     while (inductionVariable_0 < last_0);
  fft(this, this.nr_1, this.or_1);
  var frameMax = 0.0;
  var inductionVariable_1 = 1;
  var last_1 = this.jr_1 / 2 | 0;
  if (inductionVariable_1 < last_1)
    do {
      var k = inductionVariable_1;
      inductionVariable_1 = inductionVariable_1 + 1 | 0;
      var tmp0_0 = frameMax;
      var tmp0_1 = this.nr_1[k];
      // Inline function 'kotlin.math.hypot' call
      var y = this.or_1[k];
      // Inline function 'kotlin.math.max' call
      var b = hypot(tmp0_1, y);
      frameMax = Math.max(tmp0_0, b);
    }
     while (inductionVariable_1 < last_1);
  var tmp_0 = this;
  var tmp0_2 = frameMax;
  var tmp_1 = this.qr_1;
  // Inline function 'kotlin.math.exp' call
  var x = -(this.kr_1 / rateHz) / 30.0;
  // Inline function 'kotlin.math.max' call
  var b_0 = tmp_1 * Math.exp(x);
  // Inline function 'kotlin.math.max' call
  var b_1 = Math.max(0.001, b_0);
  tmp_0.qr_1 = Math.max(tmp0_2, b_1);
  var scale = 100.0 / this.qr_1;
  this.pr_1[0] = push$b(scale, this.nr_1[0]);
  this.pr_1[1] = push$b(scale, this.nr_1[this.jr_1 / 2 | 0]);
  var inductionVariable_2 = 1;
  var last_2 = this.jr_1 / 2 | 0;
  if (inductionVariable_2 < last_2)
    do {
      var k_0 = inductionVariable_2;
      inductionVariable_2 = inductionVariable_2 + 1 | 0;
      this.pr_1[imul_0(2, k_0)] = push$b(scale, this.nr_1[k_0]);
      this.pr_1[imul_0(2, k_0) + 1 | 0] = push$b(scale, this.or_1[k_0]);
    }
     while (inductionVariable_2 < last_2);
  // Inline function 'kotlin.collections.copyOf' call
  // Inline function 'kotlin.js.asDynamic' call
  return this.pr_1.slice();
};
function RaveLog$sink$lambda(_unused_var__etf5q3, _unused_var__etf5q3_0) {
  return Unit_instance;
}
function RaveLog() {
  RaveLog_instance = this;
  var tmp = this;
  tmp.sd_1 = RaveLog$sink$lambda;
}
protoOf(RaveLog).td = function (tag, message) {
  return this.sd_1(tag, message);
};
var RaveLog_instance;
function RaveLog_getInstance() {
  if (RaveLog_instance == null)
    new RaveLog();
  return RaveLog_instance;
}
function SongKey() {
  SongKey_instance = this;
  this.sr_1 = Regex_init_$Create$('(\\s*[\u2022\xB7]\\s*(hi-?res\\s+)?(lossless|dolby atmos|atmos|spatial audio|hi-?res|explicit))+\\s*$', RegexOption_IGNORE_CASE_getInstance());
  this.tr_1 = Regex_init_$Create$('\\s*[\\(\\[].*?(feat|with|remaster|version|edit|live).*?[\\)\\]]', RegexOption_IGNORE_CASE_getInstance());
  this.ur_1 = Regex_init_$Create$('\\s+-\\s+.*(remaster|version|edit|live).*$', RegexOption_IGNORE_CASE_getInstance());
  this.vr_1 = Regex_init_$Create$_0('[^\\p{L}\\p{N}]+');
}
protoOf(SongKey).wr = function (a) {
  var tmp;
  if (a == null) {
    tmp = null;
  } else {
    // Inline function 'kotlin.text.replace' call
    tmp = this.sr_1.a6(a, '');
  }
  var tmp1_safe_receiver = tmp;
  var tmp_0;
  if (tmp1_safe_receiver == null) {
    tmp_0 = null;
  } else {
    // Inline function 'kotlin.text.trim' call
    tmp_0 = toString_1(trim(isCharSequence(tmp1_safe_receiver) ? tmp1_safe_receiver : THROW_CCE()));
  }
  var tmp2_safe_receiver = tmp_0;
  var tmp_1;
  if (tmp2_safe_receiver == null) {
    tmp_1 = null;
  } else {
    // Inline function 'kotlin.takeIf' call
    var tmp_2;
    // Inline function 'kotlin.text.isNotBlank' call
    if (!isBlank(tmp2_safe_receiver)) {
      tmp_2 = tmp2_safe_receiver;
    } else {
      tmp_2 = null;
    }
    tmp_1 = tmp_2;
  }
  return tmp_1;
};
protoOf(SongKey).xr = function (t) {
  // Inline function 'kotlin.text.replace' call
  var tmp0 = this.tr_1.a6(t, '');
  // Inline function 'kotlin.text.replace' call
  // Inline function 'kotlin.text.trim' call
  var this_0 = this.ur_1.a6(tmp0, '');
  return toString_1(trim(isCharSequence(this_0) ? this_0 : THROW_CCE()));
};
protoOf(SongKey).yr = function (s) {
  // Inline function 'kotlin.text.lowercase' call
  // Inline function 'kotlin.js.asDynamic' call
  var tmp0 = s.toLowerCase();
  // Inline function 'kotlin.text.replace' call
  // Inline function 'kotlin.text.trim' call
  var this_0 = this.vr_1.a6(tmp0, ' ');
  return toString_1(trim(isCharSequence(this_0) ? this_0 : THROW_CCE()));
};
protoOf(SongKey).zr = function (title, artist) {
  var tmp0_elvis_lhs = this.wr(artist);
  return this.yr(tmp0_elvis_lhs == null ? artist : tmp0_elvis_lhs) + '|' + this.yr(this.xr(title));
};
protoOf(SongKey).as = function (title, artist, durationMs) {
  var b = this.zr(title, artist);
  return compare(durationMs, new Long(0, 0)) <= 0 || b.length < 3 ? '' : b + '|' + this.bs(durationMs).toString();
};
protoOf(SongKey).bs = function (durationMs) {
  return divide(add(durationMs, new Long(500, 0)), new Long(1000, 0));
};
protoOf(SongKey).cs = function (title, artist, durationMs) {
  // Inline function 'kotlin.text.isEmpty' call
  var this_0 = this.as(title, artist, durationMs);
  if (charSequenceLength(this_0) === 0)
    return emptyList();
  var b = this.zr(title, artist);
  var s = this.bs(durationMs);
  var tmp = b + '|' + s.toString();
  // Inline function 'kotlin.Long.minus' call
  var tmp_0 = b + '|' + subtract(s, fromInt(1)).toString();
  // Inline function 'kotlin.Long.plus' call
  var tmp$ret$2 = add(s, fromInt(1));
  return listOf_0([tmp, tmp_0, b + '|' + tmp$ret$2.toString()]);
};
var SongKey_instance;
function SongKey_getInstance() {
  if (SongKey_instance == null)
    new SongKey();
  return SongKey_instance;
}
function get_LISTENER_FEATURES() {
  _init_properties_SongListener_kt__8i8fex();
  return LISTENER_FEATURES;
}
var LISTENER_FEATURES;
function get_MODEL_BASE() {
  _init_properties_SongListener_kt__8i8fex();
  return MODEL_BASE;
}
var MODEL_BASE;
function get_MODEL_LAGS() {
  _init_properties_SongListener_kt__8i8fex();
  return MODEL_LAGS;
}
var MODEL_LAGS;
function resetSlot($this) {
  $this.at_1 = 0.0;
  $this.bt_1 = 0.0;
  $this.ct_1 = 0.0;
  $this.dt_1 = 0.0;
  $this.et_1 = 0.0;
  $this.ft_1 = 0;
  $this.gt_1 = 0;
  $this.ht_1 = 0;
}
function fold($this, b) {
  var x = b;
  while (x >= 200.0)
    x = x / 2.0;
  while (x < 100.0)
    x = x * 2.0;
  return x;
}
function nextSlotMs($this) {
  var tmp0 = $this.nt_1;
  // Inline function 'kotlin.comparisons.minOf' call
  var b = $this.mt_1.length;
  var n = Math.min(tmp0, b);
  if (n < 8)
    return $this.lt_1;
  // Inline function 'kotlin.also' call
  var this_0 = copyOf_1($this.mt_1, n);
  sort(this_0);
  var med = this_0[n / 2 | 0];
  var want = 60000.0 / med;
  var tmp;
  // Inline function 'kotlin.math.abs' call
  var x = want - $this.lt_1;
  if (Math.abs(x) > $this.lt_1 * 0.03) {
    tmp = want;
  } else {
    tmp = $this.lt_1;
  }
  return tmp;
}
function db_0($this, x) {
  // Inline function 'kotlin.math.max' call
  // Inline function 'kotlin.math.log10' call
  var x_0 = Math.max(x, 2.5);
  return 20.0 * log10(x_0);
}
function closeSlot($this, pos, dur, now) {
  // Inline function 'kotlin.math.max' call
  var a = $this.ft_1;
  var n = Math.max(a, 1);
  $this.ts_1.i(db_0($this, $this.ct_1 / n));
  $this.us_1.i(db_0($this, $this.dt_1 / n));
  $this.vs_1.i(db_0($this, $this.et_1 / n));
  $this.ws_1.i($this.at_1 / n);
  $this.xs_1.i($this.bt_1 / n);
  $this.ys_1.i($this.gt_1);
  $this.zs_1.i($this.ht_1);
  var c = $this.ts_1.m();
  $this.ss_1[0] = $this.ts_1.n(c - 1 | 0);
  $this.ss_1[1] = $this.us_1.n(c - 1 | 0);
  $this.ss_1[2] = $this.vs_1.n(c - 1 | 0);
  $this.ss_1[3] = $this.gt_1;
  $this.ss_1[4] = $this.ht_1;
  $this.vt_1 = $this.vt_1 + 1 | 0;
  if (c < 16) {
    setPart($this, SongPart_INTRO_getInstance(), pos, now, dur);
    return Unit_instance;
  }
  if ((c - $this.qt_1 | 0) < 10)
    return Unit_instance;
  var ss = sorted_0($this.ts_1);
  var p10 = ss.n(numberToInt(c * 0.1));
  var p90 = ss.n(coerceAtMost(numberToInt(c * 0.9), c - 1 | 0));
  var range = p90 - p10;
  var sRange = p90 - p10;
  var aS = sorted_0($this.us_1);
  var aRange = aS.n(coerceAtMost(numberToInt(c * 0.9), c - 1 | 0)) - aS.n(numberToInt(c * 0.1));
  var pS = sorted_0($this.vs_1);
  var pRange = pS.n(coerceAtMost(numberToInt(c * 0.9), c - 1 | 0)) - pS.n(numberToInt(c * 0.1));
  var curSub = closeSlot$mean($this.ts_1, c - 2 | 0, c);
  var posSub = closeSlot$posS(p10, sRange, curSub);
  var posNow = closeSlot$full($this, p10, sRange, aS, c, aRange, pS, pRange, c - 2 | 0, c);
  var posPre = closeSlot$full($this, p10, sRange, aS, c, aRange, pS, pRange, (c - 2 | 0) - 4 | 0, c - 2 | 0);
  var barPos = closeSlot$full($this, p10, sRange, aS, c, aRange, pS, pRange, c - 4 | 0, c);
  var kickNow = sum_0(takeLast($this.ys_1, 2));
  var kickBar = sum_0(takeLast($this.ys_1, 4));
  var curAir = closeSlot$mean($this.us_1, c - 2 | 0, c);
  var curPres = closeSlot$mean($this.vs_1, c - 2 | 0, c);
  $this.hs_1 = (closeSlot$rank(c, $this.ts_1, curSub) + closeSlot$rank(c, $this.us_1, curAir) + closeSlot$rank(c, $this.vs_1, curPres)) / 3.0;
  var airRise = (curAir - closeSlot$mean($this.us_1, (c - 2 | 0) - 4 | 0, c - 2 | 0)) / coerceAtLeast_1(aRange, 1.0);
  var presRise = (curPres - closeSlot$mean($this.vs_1, (c - 2 | 0) - 4 | 0, c - 2 | 0)) / coerceAtLeast_1(pRange, 1.0);
  var snareNow = sum_0(takeLast($this.zs_1, 4));
  var snareBefore = sum_0($this.zs_1.i2(c - 8 | 0, c - 4 | 0));
  var snareRise = snareNow >= 3 && snareNow >= snareBefore * 1.5;
  var nS = sorted_0($this.ws_1);
  var cS = sorted_0($this.xs_1);
  var noiseRise = (closeSlot$mean($this.ws_1, c - 2 | 0, c) - closeSlot$mean($this.ws_1, (c - 2 | 0) - 4 | 0, c - 2 | 0)) / coerceAtLeast_1(nS.n(coerceAtMost(numberToInt(c * 0.9), c - 1 | 0)) - nS.n(numberToInt(c * 0.1)), 0.02);
  var centRise = (closeSlot$mean($this.xs_1, c - 2 | 0, c) - closeSlot$mean($this.xs_1, (c - 2 | 0) - 4 | 0, c - 2 | 0)) / coerceAtLeast_1(cS.n(coerceAtMost(numberToInt(c * 0.9), c - 1 | 0)) - cS.n(numberToInt(c * 0.1)), 0.05);
  var signs = ((airRise > 0.15 || presRise > 0.15 ? 1 : 0) + (snareRise ? 1 : 0) | 0) + (noiseRise > 0.15 || centRise > 0.15 ? 1 : 0) | 0;
  var rising = signs >= 2;
  $this.ls_1[0] = posSub;
  $this.ls_1[1] = posNow;
  $this.ls_1[2] = posPre;
  $this.ls_1[3] = posNow - posPre;
  $this.ls_1[4] = airRise;
  $this.ls_1[5] = presRise;
  $this.ls_1[6] = noiseRise;
  $this.ls_1[7] = centRise;
  $this.ls_1[8] = snareNow;
  $this.ls_1[9] = snareNow / (snareBefore + 1.0);
  $this.ls_1[10] = kickNow;
  $this.ls_1[11] = $this.hs_1;
  $this.ls_1[12] = range;
  $this.ls_1[13] = posSub - closeSlot$posS(p10, sRange, closeSlot$mean($this.ts_1, (c - 2 | 0) - 4 | 0, c - 2 | 0));
  $this.ls_1[14] = closeSlot$posA(aS, c, aRange, curAir);
  $this.ls_1[15] = closeSlot$posP(pS, c, pRange, curPres);
  runModel($this);
  var buildEvidence = range >= 3.0 && posSub < 0.55 && rising;
  var tmp = $this;
  var tmp_0;
  if (range < 3.0) {
    tmp_0 = 0.0;
  } else {
    var tmp_1 = coerceIn_0((0.55 - posSub) / 0.55, 0.0, 1.0) * 0.5;
    // Inline function 'kotlin.math.max' call
    var tmp$ret$1 = Math.max(airRise, presRise);
    tmp_0 = tmp_1 + coerceIn_0(tmp$ret$1 / (2 * 0.15), 0.0, 1.0) * 0.5;
  }
  tmp.is_1 = tmp_0;
  var buildSlots = $this.vt_1;
  var expectDrop = $this.ds_1.equals(SongPart_BUILDUP_getInstance()) && $this.xt_1 > 0 && buildSlots >= ($this.xt_1 - 2 | 0);
  var jumpNeeded = expectDrop ? 0.18 : 0.25;
  $this.os_1 = jumpNeeded;
  var jump = posNow - posPre;
  $this.js_1 = range < 3.0 ? 0.0 : coerceIn_0(jump / jumpNeeded, 0.0, 1.0) * (kickNow > 0 ? 1.0 : 0.3);
  var fromBuild = $this.ds_1.equals(SongPart_BUILDUP_getInstance());
  var hit = range >= 3.0 && posNow >= 0.6 && jump >= jumpNeeded && kickNow >= 1 && !$this.ds_1.equals(SongPart_DROP_getInstance()) && (fromBuild || $this.vt_1 >= 8 || $this.ks_1 === 0);
  $this.ot_1 = hit ? $this.ot_1 + 1 | 0 : 0;
  var dropHit = $this.ot_1 >= 2 || (hit && jump >= jumpNeeded * 2.0);
  $this.tt_1 = buildEvidence ? $this.tt_1 + 1 | 0 : 0;
  $this.ut_1 = buildEvidence ? 0 : $this.ut_1 + 1 | 0;
  if ($this.ds_1.equals(SongPart_DROP_getInstance())) {
    $this.rt_1 = $this.rt_1 + (barPos - $this.rt_1) * 0.05;
    var fell = $this.vt_1 >= 8 && (barPos < $this.rt_1 - 0.35 || kickBar === 0);
    $this.st_1 = fell ? $this.st_1 + 1 | 0 : 0;
    if ($this.st_1 >= 4) {
      setPart($this, buildEvidence ? SongPart_BUILDUP_getInstance() : SongPart_BREAKDOWN_getInstance(), pos, now, dur);
      $this.st_1 = 0;
    }
  } else if (dropHit) {
    $this.ks_1 = $this.ks_1 + 1 | 0;
    setPart($this, SongPart_DROP_getInstance(), pos, now, dur);
    var tmp_2 = $this;
    var tmp_3;
    if ($this.ks_1 === 1) {
      tmp_3 = DropKind_FIRST_getInstance();
    } else {
      var tmp_4;
      if (compare(dur, new Long(0, 0)) > 0) {
        var tmp_5 = toNumber(pos);
        // Inline function 'kotlin.Long.times' call
        tmp_4 = tmp_5 >= toNumber(dur) * 0.6;
      } else {
        tmp_4 = false;
      }
      if (tmp_4) {
        tmp_3 = DropKind_LAST_getInstance();
      } else {
        tmp_3 = DropKind_MIDDLE_getInstance();
      }
    }
    tmp_2.es_1 = tmp_3;
    $this.rt_1 = posNow;
    $this.st_1 = 0;
  } else {
    switch ($this.ds_1.e1_1) {
      case 0:
      case 5:
      case 2:
        if ($this.tt_1 >= 2) {
          setPart($this, SongPart_BUILDUP_getInstance(), pos, now, dur);
        }

        break;
      case 3:
        if ($this.ut_1 >= 8) {
          setPart($this, $this.ks_1 === 0 ? SongPart_INTRO_getInstance() : SongPart_BREAKDOWN_getInstance(), pos, now, dur);
        }

        break;
      default:
        break;
    }
  }
  if (compare(dur, new Long(0, 0)) > 0 && compare(pos, subtract(dur, new Long(20000, 0))) > 0 && $this.ks_1 > 0 && !$this.ds_1.equals(SongPart_DROP_getInstance())) {
    setPart($this, SongPart_OUTRO_getInstance(), pos, now, dur);
  }
  $this.wt_1 = $this.wt_1 + (0.35 + 0.95 * $this.hs_1 - $this.wt_1) * 0.25;
}
function runModel($this) {
  var tmp = 0;
  var tmp_0 = get_MODEL_BASE().length;
  var tmp_1 = new Float32Array(tmp_0);
  while (tmp < tmp_0) {
    var tmp_2 = tmp;
    tmp_1[tmp_2] = $this.ls_1[get_MODEL_BASE()[tmp_2]];
    tmp = tmp + 1 | 0;
  }
  var base = tmp_1;
  $this.qs_1.i(base);
  var x = new Float32Array(imul_0(base.length, 1 + get_MODEL_LAGS().length | 0));
  var inductionVariable = 0;
  var last = base.length - 1 | 0;
  if (inductionVariable <= last)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      x[i] = base[i];
    }
     while (inductionVariable <= last);
  var indexedObject = get_MODEL_LAGS();
  var inductionVariable_0 = 0;
  var last_0 = indexedObject.length;
  while (inductionVariable_0 < last_0) {
    var li = inductionVariable_0;
    var lag = indexedObject[inductionVariable_0];
    inductionVariable_0 = inductionVariable_0 + 1 | 0;
    // Inline function 'kotlin.math.max' call
    var a = ($this.qs_1.m() - 1 | 0) - lag | 0;
    var tmp$ret$1 = Math.max(a, 0);
    var past = $this.qs_1.n(tmp$ret$1);
    var inductionVariable_1 = 0;
    var last_1 = base.length - 1 | 0;
    if (inductionVariable_1 <= last_1)
      do {
        var i_0 = inductionVariable_1;
        inductionVariable_1 = inductionVariable_1 + 1 | 0;
        x[imul_0(base.length, li + 1 | 0) + i_0 | 0] = base[i_0] - past[i_0];
      }
       while (inductionVariable_1 <= last_1);
  }
  // Inline function 'kotlin.collections.copyInto' call
  var destination = $this.ns_1;
  var endIndex = x.length;
  // Inline function 'kotlin.js.unsafeCast' call
  // Inline function 'kotlin.js.asDynamic' call
  var tmp_3 = x;
  // Inline function 'kotlin.js.unsafeCast' call
  // Inline function 'kotlin.js.asDynamic' call
  arrayCopy(tmp_3, destination, 0, 0, endIndex);
  $this.ps_1 = BuildUpModel_getInstance().u9(x);
  $this.rs_1.i($this.ps_1);
  // Inline function 'kotlin.math.max' call
  var b = $this.rs_1.m() - 4 | 0;
  var from = Math.max(0, b);
  var sum = 0.0;
  var inductionVariable_2 = from;
  var last_2 = $this.rs_1.m();
  if (inductionVariable_2 < last_2)
    do {
      var i_1 = inductionVariable_2;
      inductionVariable_2 = inductionVariable_2 + 1 | 0;
      sum = sum + $this.rs_1.n(i_1);
    }
     while (inductionVariable_2 < last_2);
  $this.ms_1 = sum / ($this.rs_1.m() - from | 0);
}
function setPart($this, p, pos, now, dur) {
  if (p.equals($this.ds_1))
    return Unit_instance;
  if ($this.ds_1.equals(SongPart_BUILDUP_getInstance()))
    $this.xt_1 = $this.vt_1;
  $this.ds_1 = p;
  $this.vt_1 = 0;
  if (!p.equals(SongPart_DROP_getInstance()))
    $this.es_1 = DropKind_NONE_getInstance();
  $this.fs_1 = p.d1_1;
  $this.gs_1 = now;
}
function closeSlot$posS(p10, sRange, x) {
  return coerceIn_0((x - p10) / coerceAtLeast_1(sRange, 0.1), -0.5, 1.5);
}
function closeSlot$mean(l, from, to) {
  var s = 0.0;
  var inductionVariable = from;
  if (inductionVariable < to)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      s = s + l.n(i);
    }
     while (inductionVariable < to);
  return s / (to - from | 0);
}
function closeSlot$posA(aS, c, aRange, x) {
  return coerceIn_0((x - aS.n(numberToInt(c * 0.1))) / coerceAtLeast_1(aRange, 1.0), -0.5, 1.5);
}
function closeSlot$posP(pS, c, pRange, x) {
  return coerceIn_0((x - pS.n(numberToInt(c * 0.1))) / coerceAtLeast_1(pRange, 1.0), -0.5, 1.5);
}
function closeSlot$full(this$0, p10, sRange, aS, c, aRange, pS, pRange, from, to) {
  var tmp0 = closeSlot$posS(p10, sRange, closeSlot$mean(this$0.ts_1, from, to));
  // Inline function 'kotlin.comparisons.minOf' call
  var b = (closeSlot$posA(aS, c, aRange, closeSlot$mean(this$0.us_1, from, to)) + closeSlot$posP(pS, c, pRange, closeSlot$mean(this$0.vs_1, from, to))) / 2.0;
  return Math.min(tmp0, b);
}
function closeSlot$rank(c, l, x) {
  var k = 0;
  var _iterator__ex2g4s = l.j();
  while (_iterator__ex2g4s.k()) {
    var v = _iterator__ex2g4s.l();
    if (v < x) {
      k = k + 1 | 0;
    }
  }
  return k / c;
}
function SongListener() {
  this.ds_1 = SongPart_INTRO_getInstance();
  this.es_1 = DropKind_NONE_getInstance();
  this.fs_1 = '';
  this.gs_1 = new Long(0, 0);
  this.hs_1 = 0.0;
  this.is_1 = 0.0;
  this.js_1 = 0.0;
  this.ks_1 = 0;
  this.ls_1 = new Float32Array(get_LISTENER_FEATURES().m());
  this.ms_1 = 0.0;
  this.ns_1 = new Float32Array(imul_0(get_MODEL_BASE().length, 1 + get_MODEL_LAGS().length | 0));
  this.os_1 = 0.25;
  this.ps_1 = 0.0;
  this.qs_1 = ArrayList_init_$Create$();
  this.rs_1 = ArrayList_init_$Create$();
  this.ss_1 = new Float32Array(5);
  this.ts_1 = ArrayList_init_$Create$();
  this.us_1 = ArrayList_init_$Create$();
  this.vs_1 = ArrayList_init_$Create$();
  this.ws_1 = ArrayList_init_$Create$();
  this.xs_1 = ArrayList_init_$Create$();
  this.ys_1 = ArrayList_init_$Create$();
  this.zs_1 = ArrayList_init_$Create$();
  this.at_1 = 0.0;
  this.bt_1 = 0.0;
  this.ct_1 = 0.0;
  this.dt_1 = 0.0;
  this.et_1 = 0.0;
  this.ft_1 = 0;
  this.gt_1 = 0;
  this.ht_1 = 0;
  this.it_1 = 0.0;
  this.jt_1 = 0.0;
  this.kt_1 = new Long(-1, -1);
  this.lt_1 = 400.0;
  this.mt_1 = new Float32Array(32);
  this.nt_1 = 0;
  this.ot_1 = 0;
  this.pt_1 = null;
  this.qt_1 = 0;
  this.rt_1 = 0.0;
  this.st_1 = 0;
  this.tt_1 = 0;
  this.ut_1 = 0;
  this.vt_1 = 0;
  this.wt_1 = 0.4;
  this.xt_1 = 0;
  this.yt_1 = 0;
}
protoOf(SongListener).zt = function () {
  return this.lt_1;
};
protoOf(SongListener).au = function () {
  return this.ts_1.m();
};
protoOf(SongListener).vd = function (now) {
  this.ws_1.x2();
  this.xs_1.x2();
  this.ts_1.x2();
  this.us_1.x2();
  this.vs_1.x2();
  this.ys_1.x2();
  this.zs_1.x2();
  this.at_1 = 0.0;
  this.bt_1 = 0.0;
  this.ct_1 = 0.0;
  this.dt_1 = 0.0;
  this.et_1 = 0.0;
  this.ft_1 = 0;
  this.gt_1 = 0;
  this.ht_1 = 0;
  this.it_1 = 0.0;
  this.jt_1 = 0.0;
  this.kt_1 = now;
  this.lt_1 = 400.0;
  this.nt_1 = 0;
  this.ds_1 = SongPart_INTRO_getInstance();
  this.es_1 = DropKind_NONE_getInstance();
  this.fs_1 = '';
  this.gs_1 = now;
  this.hs_1 = 0.0;
  this.is_1 = 0.0;
  this.js_1 = 0.0;
  this.ks_1 = 0;
  this.qs_1.x2();
  this.rs_1.x2();
  this.ms_1 = 0.0;
  this.ps_1 = 0.0;
  this.pt_1 = null;
  this.qt_1 = 0;
  this.ot_1 = 0;
  this.rt_1 = 0.0;
  this.st_1 = 0;
  this.tt_1 = 0;
  this.ut_1 = 0;
  this.vt_1 = 0;
  this.wt_1 = 0.4;
  this.xt_1 = 0;
  this.yt_1 = 0;
};
protoOf(SongListener).zi = function (f, now, positionMs, durationMs) {
  if (compare(this.kt_1, new Long(0, 0)) < 0) {
    this.vd(now);
  }
  if (!(f === this.pt_1)) {
    this.pt_1 = f;
    var containsArg = f.db_1;
    if (100.0 <= containsArg ? containsArg <= 260.0 : false) {
      this.mt_1[this.nt_1 % this.mt_1.length | 0] = fold(this, f.db_1);
      this.nt_1 = this.nt_1 + 1 | 0;
    }
    if (f.ua_1 > 0.7 && this.it_1 <= 0.7) {
      this.gt_1 = this.gt_1 + 1 | 0;
    }
    if (f.eb_1 > 0.5 && this.jt_1 <= 0.5) {
      this.ht_1 = this.ht_1 + 1 | 0;
    }
    this.it_1 = f.ua_1;
    this.jt_1 = f.eb_1;
    this.at_1 = this.at_1 + f.rb_1;
    var tmp = this;
    var tmp_0 = this.bt_1;
    // Inline function 'kotlin.math.max' call
    var a = f.sb_1;
    // Inline function 'kotlin.math.ln' call
    var x = Math.max(a, 250.0);
    tmp.bt_1 = tmp_0 + Math.log(x);
    this.ct_1 = this.ct_1 + f.lb_1;
    this.dt_1 = this.dt_1 + f.kb_1;
    this.et_1 = this.et_1 + f.mb_1;
    this.ft_1 = this.ft_1 + 1 | 0;
  }
  var gap = subtract(now, this.kt_1);
  if (compare(gap, new Long(4000, 0)) > 0) {
    this.kt_1 = now;
    resetSlot(this);
    this.qt_1 = this.ts_1.m();
    this.ot_1 = 0;
    this.st_1 = 0;
    this.tt_1 = 0;
    this.ut_1 = 0;
    return this.wt_1;
  }
  if (toNumber(gap) >= this.lt_1) {
    closeSlot(this, positionMs, durationMs, now);
    this.kt_1 = add(this.kt_1, coerceAtLeast_0(numberToLong(this.lt_1), new Long(1, 0)));
    resetSlot(this);
    this.lt_1 = nextSlotMs(this);
  }
  return this.wt_1;
};
var properties_initialized_SongListener_kt_arg4hh;
function _init_properties_SongListener_kt__8i8fex() {
  if (!properties_initialized_SongListener_kt_arg4hh) {
    properties_initialized_SongListener_kt_arg4hh = true;
    LISTENER_FEATURES = listOf_0(['posSub', 'posFull', 'posPre', 'jump', 'airRise', 'presRise', 'noiseRise', 'centRise', 'snareNow', 'snareRatio', 'kickNow', 'level', 'range', 'subDelta', 'airPos', 'presPos']);
    // Inline function 'kotlin.intArrayOf' call
    MODEL_BASE = new Int32Array([0, 1, 3, 4, 5, 6, 7, 9, 13, 14, 15, 11]);
    // Inline function 'kotlin.intArrayOf' call
    MODEL_LAGS = new Int32Array([2, 4, 8]);
  }
}
var static_init_called_8;
function static_init_8() {
  if (static_init_called_8)
    return Unit_instance;
  static_init_called_8 = true;
  MapSource_TAP_instance = new MapSource('TAP', 0);
  MapSource_REVIEW_instance = new MapSource('REVIEW', 1);
  MapSource_AUTO_instance = new MapSource('AUTO', 2);
}
var MapSource_TAP_instance;
var MapSource_REVIEW_instance;
var MapSource_AUTO_instance;
function values_2() {
  static_init_8();
  return [MapSource_TAP_getInstance(), MapSource_REVIEW_getInstance(), MapSource_AUTO_getInstance()];
}
function get_entries_2() {
  static_init_8();
  if ($ENTRIES_2 == null)
    $ENTRIES_2 = enumEntries(values_2());
  return $ENTRIES_2;
}
var $ENTRIES_2;
function MapSource(name, ordinal) {
  Enum.call(this, name, ordinal);
}
function MapPart(startMs, endMs, part, fake, conf, source) {
  fake = fake === VOID ? false : fake;
  conf = conf === VOID ? 1.0 : conf;
  source = source === VOID ? MapSource_REVIEW_getInstance() : source;
  this.bu_1 = startMs;
  this.cu_1 = endMs;
  this.du_1 = part;
  this.eu_1 = fake;
  this.fu_1 = conf;
  this.gu_1 = source;
}
protoOf(MapPart).hu = function (startMs, endMs, part, fake, conf, source) {
  return new MapPart(startMs, endMs, part, fake, conf, source);
};
protoOf(MapPart).iu = function (startMs, endMs, part, fake, conf, source, $super) {
  startMs = startMs === VOID ? this.bu_1 : startMs;
  endMs = endMs === VOID ? this.cu_1 : endMs;
  part = part === VOID ? this.du_1 : part;
  fake = fake === VOID ? this.eu_1 : fake;
  conf = conf === VOID ? this.fu_1 : conf;
  source = source === VOID ? this.gu_1 : source;
  return $super === VOID ? this.hu(startMs, endMs, part, fake, conf, source) : $super.hu.call(this, startMs, endMs, part, fake, conf, source);
};
protoOf(MapPart).toString = function () {
  return 'MapPart(startMs=' + this.bu_1.toString() + ', endMs=' + this.cu_1.toString() + ', part=' + this.du_1.toString() + ', fake=' + this.eu_1 + ', conf=' + this.fu_1 + ', source=' + this.gu_1.toString() + ')';
};
protoOf(MapPart).hashCode = function () {
  var result = this.bu_1.hashCode();
  result = imul_0(result, 31) + this.cu_1.hashCode() | 0;
  result = imul_0(result, 31) + this.du_1.hashCode() | 0;
  result = imul_0(result, 31) + getBooleanHashCode(this.eu_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.fu_1) | 0;
  result = imul_0(result, 31) + this.gu_1.hashCode() | 0;
  return result;
};
protoOf(MapPart).equals = function (other) {
  if (this === other)
    return true;
  if (!(other instanceof MapPart))
    return false;
  if (!equalsLong(this.bu_1, other.bu_1))
    return false;
  if (!equalsLong(this.cu_1, other.cu_1))
    return false;
  if (!this.du_1.equals(other.du_1))
    return false;
  if (!(this.eu_1 === other.eu_1))
    return false;
  if (!equals(this.fu_1, other.fu_1))
    return false;
  if (!this.gu_1.equals(other.gu_1))
    return false;
  return true;
};
function SongAhead(part, fake, progress, msToEnd, nextPart, nextFake, msToDrop, dropNumber, dropCount, conf, source) {
  this.bi_1 = part;
  this.ci_1 = fake;
  this.di_1 = progress;
  this.ei_1 = msToEnd;
  this.fi_1 = nextPart;
  this.gi_1 = nextFake;
  this.hi_1 = msToDrop;
  this.ii_1 = dropNumber;
  this.ji_1 = dropCount;
  this.ki_1 = conf;
  this.li_1 = source;
}
protoOf(SongAhead).toString = function () {
  return 'SongAhead(part=' + this.bi_1.toString() + ', fake=' + this.ci_1 + ', progress=' + this.di_1 + ', msToEnd=' + this.ei_1.toString() + ', nextPart=' + toString_0(this.fi_1) + ', nextFake=' + this.gi_1 + ', msToDrop=' + this.hi_1.toString() + ', dropNumber=' + this.ii_1 + ', dropCount=' + this.ji_1 + ', conf=' + this.ki_1 + ', source=' + this.li_1.toString() + ')';
};
protoOf(SongAhead).hashCode = function () {
  var result = this.bi_1.hashCode();
  result = imul_0(result, 31) + getBooleanHashCode(this.ci_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.di_1) | 0;
  result = imul_0(result, 31) + this.ei_1.hashCode() | 0;
  result = imul_0(result, 31) + (this.fi_1 == null ? 0 : this.fi_1.hashCode()) | 0;
  result = imul_0(result, 31) + getBooleanHashCode(this.gi_1) | 0;
  result = imul_0(result, 31) + this.hi_1.hashCode() | 0;
  result = imul_0(result, 31) + this.ii_1 | 0;
  result = imul_0(result, 31) + this.ji_1 | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.ki_1) | 0;
  result = imul_0(result, 31) + this.li_1.hashCode() | 0;
  return result;
};
protoOf(SongAhead).equals = function (other) {
  if (this === other)
    return true;
  if (!(other instanceof SongAhead))
    return false;
  if (!this.bi_1.equals(other.bi_1))
    return false;
  if (!(this.ci_1 === other.ci_1))
    return false;
  if (!equals(this.di_1, other.di_1))
    return false;
  if (!equalsLong(this.ei_1, other.ei_1))
    return false;
  if (!equals(this.fi_1, other.fi_1))
    return false;
  if (!(this.gi_1 === other.gi_1))
    return false;
  if (!equalsLong(this.hi_1, other.hi_1))
    return false;
  if (!(this.ii_1 === other.ii_1))
    return false;
  if (!(this.ji_1 === other.ji_1))
    return false;
  if (!equals(this.ki_1, other.ki_1))
    return false;
  if (!this.li_1.equals(other.li_1))
    return false;
  return true;
};
function isDropStart($this, i, p) {
  if (!p.du_1.equals(SongPart_DROP_getInstance()) || p.eu_1)
    return false;
  var before = getOrNull_0($this.oi_1, i - 1 | 0);
  return before == null || !before.du_1.equals(SongPart_DROP_getInstance()) || before.eu_1 || compare(before.cu_1, p.bu_1) < 0;
}
function Companion_13() {
  Companion_instance_13 = this;
  this.ju_1 = new Long(500, 0);
  this.ku_1 = new Long(600, 0);
  this.lu_1 = new Long(13000, 0);
  this.mu_1 = new Long(26000, 0);
}
protoOf(Companion_13).nu = function (text) {
  // Inline function 'kotlin.text.trim' call
  var tmp$ret$0 = toString_1(trim(isCharSequence(text) ? text : THROW_CCE()));
  var f = split(tmp$ret$0, charArrayOf([_Char___init__impl__6a9atx(59)]));
  if (f.m() < 4 || !(f.n(0) === '1'))
    return null;
  var tmp0_elvis_lhs = toLongOrNull(f.n(1));
  var tmp;
  if (tmp0_elvis_lhs == null) {
    return null;
  } else {
    tmp = tmp0_elvis_lhs;
  }
  var dur = tmp;
  // Inline function 'kotlin.collections.map' call
  var this_0 = drop(f, 3);
  // Inline function 'kotlin.collections.mapTo' call
  var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
  var _iterator__ex2g4s = this_0.j();
  while (_iterator__ex2g4s.k()) {
    var item = _iterator__ex2g4s.l();
    var c = split(item, charArrayOf([_Char___init__impl__6a9atx(44)]));
    if (!(c.m() === 6))
      return null;
    var tmp0_elvis_lhs_0 = toLongOrNull(c.n(0));
    var tmp_0;
    if (tmp0_elvis_lhs_0 == null) {
      return null;
    } else {
      tmp_0 = tmp0_elvis_lhs_0;
    }
    var from = tmp_0;
    var tmp1_elvis_lhs = toLongOrNull(c.n(1));
    var tmp_1;
    if (tmp1_elvis_lhs == null) {
      return null;
    } else {
      tmp_1 = tmp1_elvis_lhs;
    }
    var to = tmp_1;
    var tmp0 = get_entries_0();
    var tmp$ret$4;
    $l$block: {
      // Inline function 'kotlin.collections.firstOrNull' call
      var _iterator__ex2g4s_0 = tmp0.j();
      while (_iterator__ex2g4s_0.k()) {
        var element = _iterator__ex2g4s_0.l();
        if (element.d1_1 === c.n(2)) {
          tmp$ret$4 = element;
          break $l$block;
        }
      }
      tmp$ret$4 = null;
    }
    var tmp2_elvis_lhs = tmp$ret$4;
    var tmp_2;
    if (tmp2_elvis_lhs == null) {
      return null;
    } else {
      tmp_2 = tmp2_elvis_lhs;
    }
    var part = tmp_2;
    var tmp3_elvis_lhs = toIntOrNull(c.n(4));
    var tmp_3;
    if (tmp3_elvis_lhs == null) {
      return null;
    } else {
      tmp_3 = tmp3_elvis_lhs;
    }
    var conf = tmp_3;
    var tmp0_0 = get_entries_2();
    var tmp$ret$6;
    $l$block_0: {
      // Inline function 'kotlin.collections.firstOrNull' call
      var _iterator__ex2g4s_1 = tmp0_0.j();
      while (_iterator__ex2g4s_1.k()) {
        var element_0 = _iterator__ex2g4s_1.l();
        if (element_0.d1_1 === c.n(5)) {
          tmp$ret$6 = element_0;
          break $l$block_0;
        }
      }
      tmp$ret$6 = null;
    }
    var tmp4_elvis_lhs = tmp$ret$6;
    var tmp_4;
    if (tmp4_elvis_lhs == null) {
      return null;
    } else {
      tmp_4 = tmp4_elvis_lhs;
    }
    var src = tmp_4;
    var tmp$ret$3 = new MapPart(from, to, part, c.n(3) === '1', coerceIn_0(conf / 100.0, 0.0, 1.0), src);
    destination.i(tmp$ret$3);
  }
  var parts = destination;
  // Inline function 'kotlin.takeIf' call
  var this_1 = new SongMap(dur, f.n(2) === '1', parts);
  var tmp_5;
  // Inline function 'kotlin.collections.isNotEmpty' call
  if (!this_1.oi_1.o()) {
    tmp_5 = this_1;
  } else {
    tmp_5 = null;
  }
  return tmp_5;
};
var Companion_instance_13;
function Companion_getInstance_13() {
  if (Companion_instance_13 == null)
    new Companion_13();
  return Companion_instance_13;
}
function sam$kotlin_Comparator$0_0(function_0) {
  this.ou_1 = function_0;
}
protoOf(sam$kotlin_Comparator$0_0).a7 = function (a, b) {
  return this.ou_1(a, b);
};
protoOf(sam$kotlin_Comparator$0_0).compare = function (a, b) {
  return this.a7(a, b);
};
protoOf(sam$kotlin_Comparator$0_0).n1 = function () {
  return this.ou_1;
};
protoOf(sam$kotlin_Comparator$0_0).equals = function (other) {
  var tmp;
  if (!(other == null) ? isInterface(other, Comparator) : false) {
    var tmp_0;
    if (!(other == null) ? isInterface(other, FunctionAdapter) : false) {
      tmp_0 = equals(this.n1(), other.n1());
    } else {
      tmp_0 = false;
    }
    tmp = tmp_0;
  } else {
    tmp = false;
  }
  return tmp;
};
protoOf(sam$kotlin_Comparator$0_0).hashCode = function () {
  return hashCode_0(this.n1());
};
function SongMap$parts$lambda(a, b) {
  // Inline function 'kotlin.comparisons.compareValuesBy' call
  var tmp = a.bu_1;
  var tmp$ret$2 = b.bu_1;
  return compareValues(tmp, tmp$ret$2);
}
function SongMap(durationMs, complete, parts) {
  Companion_getInstance_13();
  this.mi_1 = durationMs;
  this.ni_1 = complete;
  var tmp = this;
  // Inline function 'kotlin.collections.filter' call
  // Inline function 'kotlin.collections.filterTo' call
  var destination = ArrayList_init_$Create$();
  var _iterator__ex2g4s = parts.j();
  while (_iterator__ex2g4s.k()) {
    var element = _iterator__ex2g4s.l();
    if (compare(element.cu_1, element.bu_1) > 0 && compare(element.bu_1, new Long(0, 0)) >= 0) {
      destination.i(element);
    }
  }
  // Inline function 'kotlin.collections.sortedBy' call
  // Inline function 'kotlin.comparisons.compareBy' call
  var tmp_0 = SongMap$parts$lambda;
  var tmp$ret$4 = new sam$kotlin_Comparator$0_0(tmp_0);
  // Inline function 'kotlin.let' call
  var s = sortedWith(destination, tmp$ret$4);
  // Inline function 'kotlin.collections.mapIndexed' call
  // Inline function 'kotlin.collections.mapIndexedTo' call
  var destination_0 = ArrayList_init_$Create$_0(collectionSizeOrDefault(s, 10));
  var index = 0;
  var _iterator__ex2g4s_0 = s.j();
  while (_iterator__ex2g4s_0.k()) {
    var item = _iterator__ex2g4s_0.l();
    var _unary__edvuaz = index;
    index = _unary__edvuaz + 1 | 0;
    var i = checkIndexOverflow(_unary__edvuaz);
    var next = getOrNull_0(s, i + 1 | 0);
    var tmp$ret$9 = !(next == null) && compare(next.bu_1, item.cu_1) < 0 ? item.iu(VOID, next.bu_1) : item;
    destination_0.i(tmp$ret$9);
  }
  // Inline function 'kotlin.collections.filter' call
  // Inline function 'kotlin.collections.filterTo' call
  var destination_1 = ArrayList_init_$Create$();
  var _iterator__ex2g4s_1 = destination_0.j();
  while (_iterator__ex2g4s_1.k()) {
    var element_0 = _iterator__ex2g4s_1.l();
    if (compare(element_0.cu_1, element_0.bu_1) > 0) {
      destination_1.i(element_0);
    }
  }
  tmp.oi_1 = destination_1;
  var tmp_1 = this;
  // Inline function 'kotlin.collections.filter' call
  var tmp0 = get_indices_2(this.oi_1);
  // Inline function 'kotlin.collections.filterTo' call
  var destination_2 = ArrayList_init_$Create$();
  var inductionVariable = tmp0.i8_1;
  var last = tmp0.j8_1;
  if (inductionVariable <= last)
    do {
      var element_1 = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var it = element_1;
      if (isDropStart(this, it, this.oi_1.n(it))) {
        destination_2.i(element_1);
      }
    }
     while (!(element_1 === last));
  tmp_1.pi_1 = destination_2;
  var tmp_2 = this;
  // Inline function 'kotlin.collections.map' call
  var this_0 = this.pi_1;
  // Inline function 'kotlin.collections.mapTo' call
  var destination_3 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
  var _iterator__ex2g4s_2 = this_0.j();
  while (_iterator__ex2g4s_2.k()) {
    var item_0 = _iterator__ex2g4s_2.l();
    var tmp$ret$18 = this.oi_1.n(item_0);
    destination_3.i(tmp$ret$18);
  }
  tmp_2.qi_1 = destination_3;
  var tmp_3 = this;
  // Inline function 'kotlin.collections.map' call
  var this_1 = this.qi_1;
  // Inline function 'kotlin.collections.mapTo' call
  var destination_4 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_1, 10));
  var _iterator__ex2g4s_3 = this_1.j();
  while (_iterator__ex2g4s_3.k()) {
    var item_1 = _iterator__ex2g4s_3.l();
    var tmp$ret$21 = item_1.bu_1;
    destination_4.i(tmp$ret$21);
  }
  tmp_3.ri_1 = destination_4;
}
protoOf(SongMap).pu = function (posMs) {
  var lo = 0;
  var hi = this.oi_1.m() - 1 | 0;
  while (lo <= hi) {
    var mid = (lo + hi | 0) / 2 | 0;
    var p = this.oi_1.n(mid);
    if (compare(posMs, p.bu_1) < 0)
      hi = mid - 1 | 0;
    else if (compare(posMs, p.cu_1) >= 0)
      lo = mid + 1 | 0;
    else
      return mid;
  }
  return -1;
};
protoOf(SongMap).qu = function (posMs) {
  var i = this.pu(posMs);
  if (i < 0)
    return null;
  var p = this.oi_1.n(i);
  var tmp0_safe_receiver = getOrNull_0(this.oi_1, i + 1 | 0);
  var tmp;
  if (tmp0_safe_receiver == null) {
    tmp = null;
  } else {
    // Inline function 'kotlin.takeIf' call
    var tmp_0;
    if (compare(subtract(tmp0_safe_receiver.bu_1, p.cu_1), new Long(500, 0)) <= 0) {
      tmp_0 = tmp0_safe_receiver;
    } else {
      tmp_0 = null;
    }
    tmp = tmp_0;
  }
  var next = tmp;
  var tmp0 = this.qi_1;
  var tmp$ret$2;
  $l$block: {
    // Inline function 'kotlin.collections.count' call
    var tmp_1;
    if (isInterface(tmp0, Collection)) {
      tmp_1 = tmp0.o();
    } else {
      tmp_1 = false;
    }
    if (tmp_1) {
      tmp$ret$2 = 0;
      break $l$block;
    }
    var count = 0;
    var _iterator__ex2g4s = tmp0.j();
    while (_iterator__ex2g4s.k()) {
      var element = _iterator__ex2g4s.l();
      if (compare(element.bu_1, posMs) <= 0) {
        count = count + 1 | 0;
        checkCountOverflow(count);
      }
    }
    tmp$ret$2 = count;
  }
  var number = tmp$ret$2;
  var tmp0_0 = this.qi_1;
  var tmp$ret$4;
  $l$block_0: {
    // Inline function 'kotlin.collections.firstOrNull' call
    var _iterator__ex2g4s_0 = tmp0_0.j();
    while (_iterator__ex2g4s_0.k()) {
      var element_0 = _iterator__ex2g4s_0.l();
      if (compare(element_0.bu_1, posMs) > 0) {
        tmp$ret$4 = element_0;
        break $l$block_0;
      }
    }
    tmp$ret$4 = null;
  }
  var upcoming = tmp$ret$4;
  var tmp_2 = coerceIn_0(toNumber(subtract(posMs, p.bu_1)) / toNumber(subtract(p.cu_1, p.bu_1)), 0.0, 1.0);
  var tmp_3 = subtract(p.cu_1, posMs);
  var tmp_4 = next == null ? null : next.du_1;
  var tmp_5 = (next == null ? null : next.eu_1) === true;
  var tmp_6;
  if (upcoming == null) {
    tmp_6 = null;
  } else {
    // Inline function 'kotlin.let' call
    tmp_6 = subtract(upcoming.bu_1, posMs);
  }
  var tmp4_elvis_lhs = tmp_6;
  return new SongAhead(p.du_1, p.eu_1, tmp_2, tmp_3, tmp_4, tmp_5, tmp4_elvis_lhs == null ? new Long(-1, -1) : tmp4_elvis_lhs, number, this.qi_1.m(), p.fu_1, p.gu_1);
};
protoOf(SongMap).ru = function (posMs, withinMs) {
  var best = -1;
  var bestD = withinMs;
  var _iterator__ex2g4s = this.pi_1.j();
  while (_iterator__ex2g4s.k()) {
    var i = _iterator__ex2g4s.l();
    var d = abs_0(subtract(this.oi_1.n(i).bu_1, posMs));
    if (compare(d, bestD) < 0) {
      bestD = d;
      best = i;
    }
  }
  return best;
};
protoOf(SongMap).su = function (index) {
  return this.pi_1.p(index);
};
protoOf(SongMap).tu = function (top) {
  if (top == null)
    return this;
  var out = ArrayList_init_$Create$_1(top.oi_1);
  var _iterator__ex2g4s = this.oi_1.j();
  while (_iterator__ex2g4s.k()) {
    var p = _iterator__ex2g4s.l();
    var from = p.bu_1;
    var _iterator__ex2g4s_0 = top.oi_1.j();
    $l$loop: while (_iterator__ex2g4s_0.k()) {
      var t = _iterator__ex2g4s_0.l();
      if (compare(t.cu_1, from) <= 0 || compare(t.bu_1, p.cu_1) >= 0)
        continue $l$loop;
      if (compare(t.bu_1, from) > 0) {
        out.i(p.iu(from, t.bu_1));
      }
      var tmp0 = from;
      // Inline function 'kotlin.comparisons.maxOf' call
      var b = t.cu_1;
      from = compare(tmp0, b) >= 0 ? tmp0 : b;
    }
    if (compare(from, p.cu_1) < 0) {
      out.i(p.iu(from));
    }
  }
  return new SongMap(this.mi_1, this.ni_1, out);
};
protoOf(SongMap).uu = function () {
  var tmp0 = this.oi_1;
  var tmp$ret$0;
  $l$block_0: {
    // Inline function 'kotlin.collections.any' call
    var tmp;
    if (isInterface(tmp0, Collection)) {
      tmp = tmp0.o();
    } else {
      tmp = false;
    }
    if (tmp) {
      tmp$ret$0 = false;
      break $l$block_0;
    }
    var _iterator__ex2g4s = tmp0.j();
    while (_iterator__ex2g4s.k()) {
      var element = _iterator__ex2g4s.l();
      if (element.gu_1.equals(MapSource_AUTO_getInstance())) {
        tmp$ret$0 = true;
        break $l$block_0;
      }
    }
    tmp$ret$0 = false;
  }
  return tmp$ret$0;
};
protoOf(SongMap).vu = function () {
  var tmp;
  if (!this.uu()) {
    tmp = this;
  } else {
    // Inline function 'kotlin.collections.filter' call
    var tmp0 = this.oi_1;
    // Inline function 'kotlin.collections.filterTo' call
    var destination = ArrayList_init_$Create$();
    var _iterator__ex2g4s = tmp0.j();
    while (_iterator__ex2g4s.k()) {
      var element = _iterator__ex2g4s.l();
      if (!element.gu_1.equals(MapSource_AUTO_getInstance())) {
        destination.i(element);
      }
    }
    // Inline function 'kotlin.takeIf' call
    var tmp_0;
    // Inline function 'kotlin.collections.isNotEmpty' call
    if (!destination.o()) {
      tmp_0 = destination;
    } else {
      tmp_0 = null;
    }
    var tmp0_safe_receiver = tmp_0;
    var tmp_1;
    if (tmp0_safe_receiver == null) {
      tmp_1 = null;
    } else {
      // Inline function 'kotlin.let' call
      tmp_1 = new SongMap(this.mi_1, false, tmp0_safe_receiver);
    }
    tmp = tmp_1;
  }
  return tmp;
};
protoOf(SongMap).wu = function () {
  // Inline function 'kotlin.text.buildString' call
  // Inline function 'kotlin.apply' call
  var this_0 = StringBuilder_init_$Create$_0();
  this_0.a5('1;').o5(this.mi_1).b5(_Char___init__impl__6a9atx(59)).n5(this.ni_1 ? 1 : 0);
  var _iterator__ex2g4s = this.oi_1.j();
  while (_iterator__ex2g4s.k()) {
    var p = _iterator__ex2g4s.l();
    this_0.b5(_Char___init__impl__6a9atx(59)).o5(p.bu_1).b5(_Char___init__impl__6a9atx(44)).o5(p.cu_1).b5(_Char___init__impl__6a9atx(44)).a5(p.du_1.d1_1).b5(_Char___init__impl__6a9atx(44)).n5(p.eu_1 ? 1 : 0).b5(_Char___init__impl__6a9atx(44)).n5(numberToInt(coerceIn_0(p.fu_1, 0.0, 1.0) * 100.0 + 0.5)).b5(_Char___init__impl__6a9atx(44)).a5(p.gu_1.d1_1);
  }
  return this_0.toString();
};
function shown($this, p) {
  return p.eu_1 ? SongPart_BUILDUP_getInstance() : p.du_1;
}
function learn($this, sample) {
  if (compare(abs_0(sample), new Long(1500, 0)) > 0)
    return Unit_instance;
  $this.uh_1.i(sample);
  if ($this.uh_1.m() > 7) {
    $this.uh_1.w2(0);
  }
  if ($this.uh_1.m() >= 2)
    $this.th_1 = sorted_0($this.uh_1).n($this.uh_1.m() / 2 | 0);
}
function Companion_14() {
  Companion_instance_14 = this;
  this.xu_1 = false;
  this.yu_1 = 0.6;
  this.zu_1 = 2;
  this.av_1 = new Long(250, 0);
  this.bv_1 = new Long(4000, 0);
  this.cv_1 = new Long(1000, 0);
  this.dv_1 = new Long(3000, 0);
  this.ev_1 = new Long(1500, 0);
}
var Companion_instance_14;
function Companion_getInstance_14() {
  if (Companion_instance_14 == null)
    new Companion_14();
  return Companion_instance_14;
}
function SongMapFollower() {
  Companion_getInstance_14();
  this.ph_1 = null;
  this.qh_1 = null;
  this.rh_1 = null;
  this.sh_1 = false;
  this.th_1 = new Long(0, 0);
  this.uh_1 = ArrayList_init_$Create$();
  this.vh_1 = new Long(-1, -1);
  this.wh_1 = -1;
  this.xh_1 = -1;
  this.yh_1 = -1;
  this.zh_1 = 0;
  this.ai_1 = false;
}
protoOf(SongMapFollower).wi = function (m) {
  this.ph_1 = m;
  var tmp = this;
  var tmp_0;
  if (this.ai_1) {
    tmp_0 = m;
  } else {
    tmp_0 = m == null ? null : m.vu();
  }
  tmp.qh_1 = tmp_0;
  this.rh_1 = null;
  this.sh_1 = false;
  this.vh_1 = new Long(-1, -1);
  this.wh_1 = -1;
  this.xh_1 = -1;
  this.yh_1 = -1;
  this.zh_1 = 0;
};
protoOf(SongMapFollower).yi = function () {
  this.uh_1.x2();
  this.th_1 = new Long(0, 0);
};
protoOf(SongMapFollower).ea = function (positionMs, hit, barMs) {
  var m = this.qh_1;
  if (m == null || this.sh_1 || compare(positionMs, new Long(0, 0)) < 0) {
    this.rh_1 = null;
    return null;
  }
  var raw = subtract(positionMs, this.th_1);
  var jumpedBack = compare(this.vh_1, new Long(0, 0)) >= 0 && compare(raw, subtract(this.vh_1, new Long(1000, 0))) < 0;
  var jumpedOn = compare(this.vh_1, new Long(0, 0)) >= 0 && compare(raw, add(this.vh_1, new Long(3000, 0))) > 0;
  var jumped = compare(this.vh_1, new Long(0, 0)) < 0 || jumpedBack || jumpedOn;
  if (jumped) {
    this.wh_1 = -1;
    this.yh_1 = -1;
    this.xh_1 = -1;
  }
  var tmp = this;
  var tmp_0;
  if (compare(this.vh_1, new Long(0, 0)) < 0 || jumpedBack) {
    tmp_0 = raw;
  } else {
    // Inline function 'kotlin.comparisons.maxOf' call
    var a = this.vh_1;
    tmp_0 = compare(a, raw) >= 0 ? a : raw;
  }
  tmp.vh_1 = tmp_0;
  var i = m.pu(this.vh_1);
  var here = m.qu(this.vh_1);
  // Inline function 'kotlin.takeIf' call
  var tmp_1;
  if (i >= 0) {
    tmp_1 = i;
  } else {
    tmp_1 = null;
  }
  var tmp0_safe_receiver = tmp_1;
  var tmp_2;
  if (tmp0_safe_receiver == null) {
    tmp_2 = null;
  } else {
    // Inline function 'kotlin.let' call
    tmp_2 = m.oi_1.n(tmp0_safe_receiver);
  }
  var mine = tmp_2;
  var controls = !(mine == null) && (!mine.gu_1.equals(MapSource_AUTO_getInstance()) || (this.ai_1 && mine.fu_1 >= 0.6));
  this.rh_1 = controls ? here : null;
  var d = m.ru(raw, new Long(4000, 0));
  if (d >= 0 && (!m.oi_1.n(d).gu_1.equals(MapSource_AUTO_getInstance()) || this.ai_1)) {
    var p = m.oi_1.n(d);
    var window_0 = numberToLong(p.gu_1.equals(MapSource_TAP_getInstance()) ? barMs : barMs * 0.5);
    var off = subtract(raw, p.bu_1);
    if (hit && !(this.yh_1 === d) && compare(off, window_0) > 0 && this.uh_1.m() < 2 && !p.gu_1.equals(MapSource_TAP_getInstance()) && p.fu_1 >= 0.6 && compare(subtract(positionMs, p.bu_1), new Long(1500, 0)) <= 0) {
      this.yh_1 = d;
      this.zh_1 = 0;
      learn(this, subtract(positionMs, p.bu_1));
    } else if (hit && !(this.yh_1 === d) && compare(abs_0(off), window_0) <= 0 && p.fu_1 >= 0.6) {
      this.yh_1 = d;
      this.zh_1 = 0;
      if (!p.gu_1.equals(MapSource_TAP_getInstance())) {
        learn(this, subtract(positionMs, p.bu_1));
      }
      if (compare(off, new Long(0, 0)) < 0 && !(d === i)) {
        this.wh_1 = d;
        return SongPart_DROP_getInstance();
      }
    }
    if (jumped && compare(off, new Long(0, 0)) > 0)
      this.xh_1 = d;
    if (compare(off, new Long(1500, 0)) > 0 && !(this.xh_1 === d)) {
      this.xh_1 = d;
      var tmp_3;
      if (!(this.yh_1 === d) && p.gu_1.equals(MapSource_AUTO_getInstance())) {
        this.zh_1 = this.zh_1 + 1 | 0;
        tmp_3 = this.zh_1 >= 2;
      } else {
        tmp_3 = false;
      }
      if (tmp_3) {
        this.sh_1 = true;
        this.rh_1 = null;
        return null;
      }
    }
  }
  if (this.wh_1 >= 0 && this.wh_1 < m.oi_1.m() && compare(raw, m.oi_1.n(this.wh_1).bu_1) < 0 && toNumber(subtract(m.oi_1.n(this.wh_1).bu_1, raw)) <= barMs)
    return SongPart_DROP_getInstance();
  if (!controls || here == null || mine == null)
    return null;
  if (here.bi_1.equals(SongPart_DROP_getInstance()) && !here.ci_1) {
    var since = subtract(this.vh_1, mine.bu_1);
    if (m.su(i) && !jumped && !(this.wh_1 === i) && !(this.yh_1 === i) && compare(since, new Long(250, 0)) < 0) {
      var before = getOrNull_0(m.oi_1, i - 1 | 0);
      return !(before == null) && compare(subtract(mine.bu_1, before.cu_1), new Long(500, 0)) <= 0 ? shown(this, before) : null;
    }
    this.wh_1 = i;
  } else if (this.wh_1 >= 0 && !(i === this.wh_1))
    this.wh_1 = -1;
  return shown(this, mine);
};
function MapSource_TAP_getInstance() {
  static_init_8();
  return MapSource_TAP_instance;
}
function MapSource_REVIEW_getInstance() {
  static_init_8();
  return MapSource_REVIEW_instance;
}
function MapSource_AUTO_getInstance() {
  static_init_8();
  return MapSource_AUTO_instance;
}
function MapSlot(posMs, lengthMs, sub, air, presence, kicks, snares, bands, livePart) {
  this.fv_1 = posMs;
  this.gv_1 = lengthMs;
  this.hv_1 = sub;
  this.iv_1 = air;
  this.jv_1 = presence;
  this.kv_1 = kicks;
  this.lv_1 = snares;
  this.mv_1 = bands;
  this.nv_1 = livePart;
}
function Companion_15() {
  this.ov_1 = 12;
  this.pv_1 = 4000;
}
var Companion_instance_15;
function Companion_getInstance_15() {
  return Companion_instance_15;
}
function sam$kotlin_Comparator$0_1(function_0) {
  this.qv_1 = function_0;
}
protoOf(sam$kotlin_Comparator$0_1).a7 = function (a, b) {
  return this.qv_1(a, b);
};
protoOf(sam$kotlin_Comparator$0_1).compare = function (a, b) {
  return this.a7(a, b);
};
protoOf(sam$kotlin_Comparator$0_1).n1 = function () {
  return this.qv_1;
};
protoOf(sam$kotlin_Comparator$0_1).equals = function (other) {
  var tmp;
  if (!(other == null) ? isInterface(other, Comparator) : false) {
    var tmp_0;
    if (!(other == null) ? isInterface(other, FunctionAdapter) : false) {
      tmp_0 = equals(this.n1(), other.n1());
    } else {
      tmp_0 = false;
    }
    tmp = tmp_0;
  } else {
    tmp = false;
  }
  return tmp;
};
protoOf(sam$kotlin_Comparator$0_1).hashCode = function () {
  return hashCode_0(this.n1());
};
function SongMapRecorder$ordered$lambda(this$0) {
  return function (a, b) {
    // Inline function 'kotlin.comparisons.compareValuesBy' call
    var tmp = this$0.rv_1.n(a).fv_1;
    var tmp$ret$2 = this$0.rv_1.n(b).fv_1;
    return compareValues(tmp, tmp$ret$2);
  };
}
function SongMapRecorder() {
  this.rv_1 = ArrayList_init_$Create$();
  this.sv_1 = 0;
  this.tv_1 = new Float32Array(12);
  this.uv_1 = 0;
  this.vv_1 = null;
}
protoOf(SongMapRecorder).wj = function () {
  this.rv_1.x2();
  this.sv_1 = 0;
  fill_0(this.tv_1, 0.0);
  this.uv_1 = 0;
  this.vv_1 = null;
};
protoOf(SongMapRecorder).wv = function (f, listener, livePart, positionMs) {
  if (!(f === this.vv_1)) {
    this.vv_1 = f;
    var per = f.za_1.m() / 12 | 0;
    if (per > 0) {
      var inductionVariable = 0;
      if (inductionVariable < 12)
        do {
          var b = inductionVariable;
          inductionVariable = inductionVariable + 1 | 0;
          var s = 0.0;
          var inductionVariable_0 = 0;
          if (inductionVariable_0 < per)
            do {
              var k = inductionVariable_0;
              inductionVariable_0 = inductionVariable_0 + 1 | 0;
              s = s + f.za_1.n(imul_0(b, per) + k | 0);
            }
             while (inductionVariable_0 < per);
          var _array__4zh2yp = this.tv_1;
          _array__4zh2yp[b] = _array__4zh2yp[b] + s / per;
        }
         while (inductionVariable < 12);
      this.uv_1 = this.uv_1 + 1 | 0;
    }
  }
  if (listener.au() < this.sv_1)
    this.sv_1 = listener.au();
  if (listener.au() === this.sv_1)
    return Unit_instance;
  this.sv_1 = listener.au();
  var l = listener.ss_1;
  if (compare(positionMs, new Long(0, 0)) >= 0 && this.rv_1.m() < 4000) {
    var tmp = listener.zt();
    var tmp_0 = l[0];
    var tmp_1 = l[1];
    var tmp_2 = l[2];
    var tmp_3 = l[3];
    var tmp_4 = l[4];
    var tmp_5 = 0;
    var tmp_6 = new Float32Array(12);
    while (tmp_5 < 12) {
      var tmp_7 = tmp_5;
      var tmp_8 = this.tv_1[tmp_7];
      // Inline function 'kotlin.math.max' call
      var a = this.uv_1;
      tmp_6[tmp_7] = tmp_8 / Math.max(a, 1);
      tmp_5 = tmp_5 + 1 | 0;
    }
    this.rv_1.i(new MapSlot(positionMs, tmp, tmp_0, tmp_1, tmp_2, tmp_3, tmp_4, tmp_6, livePart));
  }
  fill_0(this.tv_1, 0.0);
  this.uv_1 = 0;
};
protoOf(SongMapRecorder).xv = function () {
  var out = ArrayList_init_$Create$();
  // Inline function 'kotlin.collections.sortedBy' call
  var this_0 = get_indices_2(this.rv_1);
  // Inline function 'kotlin.comparisons.compareBy' call
  var tmp = SongMapRecorder$ordered$lambda(this);
  var tmp$ret$1 = new sam$kotlin_Comparator$0_1(tmp);
  var _iterator__ex2g4s = sortedWith(this_0, tmp$ret$1).j();
  while (_iterator__ex2g4s.k()) {
    var i = _iterator__ex2g4s.l();
    var p = lastOrNull(out);
    if (p == null || toNumber(subtract(this.rv_1.n(i).fv_1, this.rv_1.n(p).fv_1)) >= this.rv_1.n(i).gv_1 * 0.6) {
      out.i(i);
    } else if (i > p) {
      out.q1(out.m() - 1 | 0, i);
    }
  }
  // Inline function 'kotlin.collections.map' call
  // Inline function 'kotlin.collections.mapTo' call
  var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(out, 10));
  var _iterator__ex2g4s_0 = out.j();
  while (_iterator__ex2g4s_0.k()) {
    var item = _iterator__ex2g4s_0.l();
    var tmp$ret$4 = this.rv_1.n(item);
    destination.i(tmp$ret$4);
  }
  return destination;
};
protoOf(SongMapRecorder).yv = function (durationMs) {
  if (compare(durationMs, new Long(0, 0)) <= 0)
    return 0.0;
  // Inline function 'kotlin.collections.sumOf' call
  var sum = 0;
  var _iterator__ex2g4s = this.xv().j();
  while (_iterator__ex2g4s.k()) {
    var element = _iterator__ex2g4s.l();
    var tmp = sum;
    sum = tmp + element.gv_1;
  }
  var tmp$ret$0 = sum;
  return coerceIn_0(tmp$ret$0 / toNumber(durationMs), 0.0, 1.0);
};
function segments($this, cuts, full, raw, spread, hits) {
  var n = full.length;
  var thr = $this.nw(full);
  var acc = new Float32Array(n + 1 | 0);
  var inductionVariable = 0;
  if (inductionVariable < n)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var tmp = i + 1 | 0;
      var tmp_0 = acc[i];
      var tmp_1 = full[i] - thr;
      // Inline function 'kotlin.math.max' call
      acc[tmp] = tmp_0 + tmp_1 / Math.max(spread, 0.1);
    }
     while (inductionVariable < n);
  var m = cuts.m();
  var tmp_2 = 0;
  // Inline function 'kotlin.arrayOfNulls' call
  var tmp_3 = Array(m);
  while (tmp_2 < m) {
    // Inline function 'kotlin.floatArrayOf' call
    tmp_3[tmp_2] = new Float32Array([-Infinity, -Infinity]);
    tmp_2 = tmp_2 + 1 | 0;
  }
  var best = tmp_3;
  var tmp_4 = 0;
  // Inline function 'kotlin.arrayOfNulls' call
  var tmp_5 = Array(m);
  while (tmp_4 < m) {
    // Inline function 'kotlin.intArrayOf' call
    tmp_5[tmp_4] = new Int32Array([-1, -1]);
    tmp_4 = tmp_4 + 1 | 0;
  }
  var from = tmp_5;
  var inductionVariable_0 = 1;
  if (inductionVariable_0 < m)
    do {
      var j = inductionVariable_0;
      inductionVariable_0 = inductionVariable_0 + 1 | 0;
      var inductionVariable_1 = 0;
      if (inductionVariable_1 <= 1)
        do {
          var s = inductionVariable_1;
          inductionVariable_1 = inductionVariable_1 + 1 | 0;
          var inductionVariable_2 = 0;
          if (inductionVariable_2 < j)
            $l$loop: do {
              var i_0 = inductionVariable_2;
              inductionVariable_2 = inductionVariable_2 + 1 | 0;
              var before = i_0 === 0 ? 0.0 : best[i_0][1 - s | 0];
              if (before === -Infinity)
                continue $l$loop;
              var gain = acc[cuts.n(j)] - acc[cuts.n(i_0)];
              var v = before + (s === 1 ? gain : -gain);
              if (i_0 > 0)
                v = v - 4.0;
              if (s === 1 && i_0 > 0) {
                var tmp_6 = v;
                var tmp_7 = 4.0 * jump($this, raw, cuts.n(i_0));
                // Inline function 'kotlin.math.max' call
                v = tmp_6 + tmp_7 / Math.max(spread, 0.1);
                var tmp$ret$8;
                $l$block_0: {
                  // Inline function 'kotlin.collections.any' call
                  var tmp_8;
                  if (isInterface(hits, Collection)) {
                    tmp_8 = hits.o();
                  } else {
                    tmp_8 = false;
                  }
                  if (tmp_8) {
                    tmp$ret$8 = false;
                    break $l$block_0;
                  }
                  var _iterator__ex2g4s = hits.j();
                  while (_iterator__ex2g4s.k()) {
                    var element = _iterator__ex2g4s.l();
                    if (abs_1(element - cuts.n(i_0) | 0) <= 1) {
                      tmp$ret$8 = true;
                      break $l$block_0;
                    }
                  }
                  tmp$ret$8 = false;
                }
                if (tmp$ret$8)
                  v = v + 6.0;
                if ((cuts.n(j) - cuts.n(i_0) | 0) < 8)
                  v = v - 6.0;
              }
              if (v > best[j][s]) {
                best[j][s] = v;
                from[j][s] = i_0;
              }
            }
             while (inductionVariable_2 < j);
        }
         while (inductionVariable_1 <= 1);
    }
     while (inductionVariable_0 < m);
  var out = ArrayList_init_$Create$();
  var j_0 = m - 1 | 0;
  var s_0 = best[j_0][1] > best[j_0][0] ? 1 : 0;
  while (j_0 > 0) {
    var i_1 = from[j_0][s_0];
    if (s_0 === 1) {
      out.i(until(cuts.n(i_1), cuts.n(j_0)));
    }
    j_0 = i_1;
    s_0 = 1 - s_0 | 0;
  }
  return reversed(out);
}
function toMap($this, slots, drops, durationMs, complete) {
  var n = slots.m();
  // Inline function 'kotlin.collections.mapIndexed' call
  // Inline function 'kotlin.collections.mapIndexedTo' call
  var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(drops, 10));
  var index = 0;
  var _iterator__ex2g4s = drops.j();
  while (_iterator__ex2g4s.k()) {
    var item = _iterator__ex2g4s.l();
    var _unary__edvuaz = index;
    index = _unary__edvuaz + 1 | 0;
    var i = checkIndexOverflow(_unary__edvuaz);
    var next = getOrNull_0(drops, i + 1 | 0);
    var tmp$ret$2 = !(next == null) && ((item.j8_1 - item.i8_1 | 0) + 1 | 0) < 16 && ((next.i8_1 - item.j8_1 | 0) - 1 | 0) <= 32;
    destination.i(tmp$ret$2);
  }
  var fake = destination;
  var tmp0 = get_indices_2(drops);
  var tmp$ret$3;
  $l$block: {
    // Inline function 'kotlin.collections.firstOrNull' call
    var inductionVariable = tmp0.i8_1;
    var last = tmp0.j8_1;
    if (inductionVariable <= last)
      do {
        var element = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var it = element;
        if (!fake.n(it)) {
          tmp$ret$3 = element;
          break $l$block;
        }
      }
       while (!(element === last));
    tmp$ret$3 = null;
  }
  var tmp0_safe_receiver = tmp$ret$3;
  var tmp;
  if (tmp0_safe_receiver == null) {
    tmp = null;
  } else {
    // Inline function 'kotlin.let' call
    tmp = drops.n(tmp0_safe_receiver).i8_1;
  }
  var tmp1_elvis_lhs = tmp;
  var firstReal = tmp1_elvis_lhs == null ? n : tmp1_elvis_lhs;
  // Inline function 'kotlin.collections.lastOrNull' call
  var last_0 = null;
  var progression = get_indices_2(drops);
  var inductionVariable_0 = progression.i8_1;
  var last_1 = progression.j8_1;
  if (inductionVariable_0 <= last_1)
    do {
      var element_0 = inductionVariable_0;
      inductionVariable_0 = inductionVariable_0 + 1 | 0;
      var it_0 = element_0;
      if (!fake.n(it_0)) {
        last_0 = element_0;
      }
    }
     while (!(element_0 === last_1));
  var tmp2_safe_receiver = last_0;
  var tmp_0;
  if (tmp2_safe_receiver == null) {
    tmp_0 = null;
  } else {
    // Inline function 'kotlin.let' call
    tmp_0 = drops.n(tmp2_safe_receiver).j8_1;
  }
  var tmp3_elvis_lhs = tmp_0;
  var lastReal = tmp3_elvis_lhs == null ? -1 : tmp3_elvis_lhs;
  var tmp$ret$11;
  $l$block_0: {
    // Inline function 'kotlin.collections.indexOfFirst' call
    var index_0 = 0;
    var _iterator__ex2g4s_0 = slots.j();
    while (_iterator__ex2g4s_0.k()) {
      var item_0 = _iterator__ex2g4s_0.l();
      if (!item_0.nv_1.equals(SongPart_INTRO_getInstance())) {
        tmp$ret$11 = index_0;
        break $l$block_0;
      }
      index_0 = index_0 + 1 | 0;
    }
    tmp$ret$11 = -1;
  }
  // Inline function 'kotlin.let' call
  var it_1 = tmp$ret$11;
  var leftIntro = it_1 < 0 ? n : it_1;
  var tmp_1 = 0;
  // Inline function 'kotlin.arrayOfNulls' call
  var tmp_2 = Array(n);
  while (tmp_1 < n) {
    var tmp_3 = tmp_1;
    tmp_2[tmp_3] = tmp_3 < firstReal && tmp_3 < leftIntro ? SongPart_INTRO_getInstance() : SongPart_BREAKDOWN_getInstance();
    tmp_1 = tmp_1 + 1 | 0;
  }
  var part = tmp_2;
  var isFake = booleanArray(n);
  var iterator = drops.j();
  var index_1 = 0;
  while (iterator.k()) {
    var i_0 = index_1;
    index_1 = index_1 + 1 | 0;
    var d = iterator.l();
    var _iterator__ex2g4s_1 = d.j();
    while (_iterator__ex2g4s_1.k()) {
      var t = _iterator__ex2g4s_1.l();
      part[t] = SongPart_DROP_getInstance();
      isFake[t] = fake.n(i_0);
    }
    if (d.i8_1 > 0) {
      // Inline function 'kotlin.math.max' call
      var b = d.i8_1 - 16 | 0;
      var inductionVariable_1 = Math.max(0, b);
      var last_2 = d.i8_1;
      if (inductionVariable_1 < last_2)
        do {
          var t_0 = inductionVariable_1;
          inductionVariable_1 = inductionVariable_1 + 1 | 0;
          if (!part[t_0].equals(SongPart_DROP_getInstance())) {
            part[t_0] = SongPart_BUILDUP_getInstance();
          }
        }
         while (inductionVariable_1 < last_2);
    }
  }
  // Inline function 'kotlin.math.min' call
  var b_0 = n / 5 | 0;
  var tail = Math.min(64, b_0);
  if (complete && (0 <= lastReal ? lastReal < (n - 1 | 0) : false)) {
    var tmp0_0 = lastReal + 1 | 0;
    // Inline function 'kotlin.math.max' call
    var b_1 = n - tail | 0;
    var inductionVariable_2 = Math.max(tmp0_0, b_1);
    if (inductionVariable_2 < n)
      do {
        var t_1 = inductionVariable_2;
        inductionVariable_2 = inductionVariable_2 + 1 | 0;
        if (part[t_1].equals(SongPart_BREAKDOWN_getInstance())) {
          part[t_1] = SongPart_OUTRO_getInstance();
        }
      }
       while (inductionVariable_2 < n);
  }
  var parts = ArrayList_init_$Create$();
  var a = 0;
  while (a < n) {
    var b_2 = a;
    while (b_2 < n && part[b_2].equals(part[a]) && isFake[b_2] === isFake[a] && (b_2 === a || compare(subtract(slots.n(b_2).fv_1, slots.n(b_2 - 1 | 0).fv_1), new Long(4000, 0)) < 0)) {
      b_2 = b_2 + 1 | 0;
    }
    var tmp_4;
    if (b_2 < n && compare(subtract(slots.n(b_2).fv_1, slots.n(b_2 - 1 | 0).fv_1), new Long(4000, 0)) < 0) {
      tmp_4 = slots.n(b_2).fv_1;
    } else if (b_2 >= n && complete) {
      // Inline function 'kotlin.math.max' call
      var b_3 = slots.n(n - 1 | 0).fv_1;
      tmp_4 = compare(durationMs, b_3) >= 0 ? durationMs : b_3;
    } else {
      tmp_4 = add(slots.n(b_2 - 1 | 0).fv_1, numberToLong(slots.n(b_2 - 1 | 0).gv_1));
    }
    var end = tmp_4;
    parts.i(new MapPart(start_1($this, slots, a), b_2 < n && equalsLong(end, slots.n(b_2).fv_1) ? start_1($this, slots, b_2) : end, part[a], isFake[a], 0.65, MapSource_AUTO_getInstance()));
    a = b_2;
  }
  // Inline function 'kotlin.takeIf' call
  var this_0 = new SongMap(durationMs, complete, parts);
  var tmp_5;
  // Inline function 'kotlin.collections.isNotEmpty' call
  if (!this_0.oi_1.o()) {
    tmp_5 = this_0;
  } else {
    tmp_5 = null;
  }
  return tmp_5;
}
function start_1($this, slots, i) {
  var tmp;
  if (i === 0) {
    tmp = coerceAtLeast_0(new Long(0, 0), subtract(slots.n(0).fv_1, numberToLong(slots.n(0).gv_1)));
  } else {
    var tmp0 = new Long(0, 0);
    // Inline function 'kotlin.math.max' call
    var b = subtract(slots.n(i).fv_1, numberToLong(slots.n(i).gv_1));
    tmp = compare(tmp0, b) >= 0 ? tmp0 : b;
  }
  return tmp;
}
function rel($this, x) {
  var a = $this.ow(x, 0.1);
  var b = $this.ow(x, 0.9);
  var tmp = 0;
  var tmp_0 = x.length;
  var tmp_1 = new Float32Array(tmp_0);
  while (tmp < tmp_0) {
    var tmp_2 = tmp;
    var tmp_3 = x[tmp_2] - a;
    // Inline function 'kotlin.math.max' call
    var a_0 = b - a;
    var tmp$ret$1 = Math.max(a_0, 0.001);
    tmp_1[tmp_2] = coerceIn_0(tmp_3 / tmp$ret$1, -0.5, 1.5);
    tmp = tmp + 1 | 0;
  }
  return tmp_1;
}
function smooth($this, x, k) {
  var tmp = 0;
  var tmp_0 = x.length;
  var tmp_1 = new Float32Array(tmp_0);
  while (tmp < tmp_0) {
    var tmp_2 = tmp;
    var s = 0.0;
    var inductionVariable = tmp_2 - (k / 2 | 0) | 0;
    var last = (tmp_2 - (k / 2 | 0) | 0) + k | 0;
    if (inductionVariable < last)
      do {
        var j = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        s = s + x[coerceIn_1(j, 0, x.length - 1 | 0)];
      }
       while (inductionVariable < last);
    tmp_1[tmp_2] = s / k;
    tmp = tmp + 1 | 0;
  }
  return tmp_1;
}
function standardize($this, x) {
  var m = average(x);
  var v = 0.0;
  var inductionVariable = 0;
  var last = x.length;
  while (inductionVariable < last) {
    var e = x[inductionVariable];
    inductionVariable = inductionVariable + 1 | 0;
    v = v + (e - m) * (e - m);
  }
  // Inline function 'kotlin.math.sqrt' call
  var x_0 = v / x.length;
  var sd = Math.sqrt(x_0) + 1.0E-6;
  var inductionVariable_0 = 0;
  var last_0 = x.length - 1 | 0;
  if (inductionVariable_0 <= last_0)
    do {
      var i = inductionVariable_0;
      inductionVariable_0 = inductionVariable_0 + 1 | 0;
      x[i] = (x[i] - m) / sd;
    }
     while (inductionVariable_0 <= last_0);
}
function jump($this, x, t, h) {
  h = h === VOID ? 4 : h;
  // Inline function 'kotlin.math.max' call
  var b = t - h | 0;
  var a = Math.max(0, b);
  var tmp0 = x.length;
  // Inline function 'kotlin.math.min' call
  var b_0 = t + h | 0;
  var b_1 = Math.min(tmp0, b_0);
  if (t <= a || b_1 <= t)
    return 0.0;
  var before = 0.0;
  var inductionVariable = a;
  if (inductionVariable < t)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      before = before + x[i];
    }
     while (inductionVariable < t);
  var after = 0.0;
  var inductionVariable_0 = t;
  if (inductionVariable_0 < b_1)
    do {
      var i_0 = inductionVariable_0;
      inductionVariable_0 = inductionVariable_0 + 1 | 0;
      after = after + x[i_0];
    }
     while (inductionVariable_0 < b_1);
  return after / (b_1 - t | 0) - before / (t - a | 0);
}
function novelty($this, f, h) {
  var n = f.n(0).length;
  var d = f.m();
  var out = new Float32Array(n);
  var ma = new Float32Array(d);
  var mb = new Float32Array(d);
  var inductionVariable = h;
  var last = n - h | 0;
  if (inductionVariable < last)
    do {
      var t = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var inductionVariable_0 = 0;
      if (inductionVariable_0 < d)
        do {
          var k = inductionVariable_0;
          inductionVariable_0 = inductionVariable_0 + 1 | 0;
          var a = 0.0;
          var b = 0.0;
          var inductionVariable_1 = 0;
          if (inductionVariable_1 < h)
            do {
              var i = inductionVariable_1;
              inductionVariable_1 = inductionVariable_1 + 1 | 0;
              a = a + f.n(k)[(t - h | 0) + i | 0];
              b = b + f.n(k)[t + i | 0];
            }
             while (inductionVariable_1 < h);
          ma[k] = a / h;
          mb[k] = b / h;
        }
         while (inductionVariable_0 < d);
      var within = 0.0;
      var inductionVariable_2 = 0;
      if (inductionVariable_2 < h)
        do {
          var i_0 = inductionVariable_2;
          inductionVariable_2 = inductionVariable_2 + 1 | 0;
          var a_0 = 0.0;
          var b_0 = 0.0;
          var inductionVariable_3 = 0;
          if (inductionVariable_3 < d)
            do {
              var k_0 = inductionVariable_3;
              inductionVariable_3 = inductionVariable_3 + 1 | 0;
              var x = f.n(k_0)[(t - h | 0) + i_0 | 0] - ma[k_0];
              var y = f.n(k_0)[t + i_0 | 0] - mb[k_0];
              a_0 = a_0 + x * x;
              b_0 = b_0 + y * y;
            }
             while (inductionVariable_3 < d);
          var tmp = within;
          // Inline function 'kotlin.math.sqrt' call
          var x_0 = a_0;
          var tmp_0 = Math.sqrt(x_0);
          // Inline function 'kotlin.math.sqrt' call
          var x_1 = b_0;
          within = tmp + (tmp_0 + Math.sqrt(x_1));
        }
         while (inductionVariable_2 < h);
      var between = 0.0;
      var inductionVariable_4 = 0;
      if (inductionVariable_4 < d)
        do {
          var k_1 = inductionVariable_4;
          inductionVariable_4 = inductionVariable_4 + 1 | 0;
          var x_2 = ma[k_1] - mb[k_1];
          between = between + x_2 * x_2;
        }
         while (inductionVariable_4 < d);
      // Inline function 'kotlin.math.sqrt' call
      var x_3 = between;
      out[t] = Math.sqrt(x_3) / (within / imul_0(2, h) + 0.001);
    }
     while (inductionVariable < last);
  return out;
}
function peaks($this, x, minDist, z) {
  var m = average(x);
  var v = 0.0;
  var inductionVariable = 0;
  var last = x.length;
  while (inductionVariable < last) {
    var e = x[inductionVariable];
    inductionVariable = inductionVariable + 1 | 0;
    v = v + (e - m) * (e - m);
  }
  // Inline function 'kotlin.math.sqrt' call
  var x_0 = v / x.length;
  var thr = m + z * Math.sqrt(x_0);
  var keep = ArrayList_init_$Create$();
  // Inline function 'kotlin.collections.filter' call
  var tmp0 = until(1, x.length - 1 | 0);
  // Inline function 'kotlin.collections.filterTo' call
  var destination = ArrayList_init_$Create$();
  var inductionVariable_0 = tmp0.i8_1;
  var last_0 = tmp0.j8_1;
  if (inductionVariable_0 <= last_0)
    do {
      var element = inductionVariable_0;
      inductionVariable_0 = inductionVariable_0 + 1 | 0;
      var it = element;
      if (x[it] >= thr && x[it] >= x[it - 1 | 0] && x[it] >= x[it + 1 | 0]) {
        destination.i(element);
      }
    }
     while (!(element === last_0));
  // Inline function 'kotlin.collections.sortedByDescending' call
  // Inline function 'kotlin.comparisons.compareByDescending' call
  var tmp = SongMapper$peaks$lambda(x);
  var tmp$ret$5 = new sam$kotlin_Comparator$0_2(tmp);
  var _iterator__ex2g4s = sortedWith(destination, tmp$ret$5).j();
  while (_iterator__ex2g4s.k()) {
    var t = _iterator__ex2g4s.l();
    var tmp$ret$6;
    $l$block_0: {
      // Inline function 'kotlin.collections.all' call
      var tmp_0;
      if (isInterface(keep, Collection)) {
        tmp_0 = keep.o();
      } else {
        tmp_0 = false;
      }
      if (tmp_0) {
        tmp$ret$6 = true;
        break $l$block_0;
      }
      var _iterator__ex2g4s_0 = keep.j();
      while (_iterator__ex2g4s_0.k()) {
        var element_0 = _iterator__ex2g4s_0.l();
        if (!(abs_1(element_0 - t | 0) >= minDist)) {
          tmp$ret$6 = false;
          break $l$block_0;
        }
      }
      tmp$ret$6 = true;
    }
    if (tmp$ret$6) {
      keep.i(t);
    }
  }
  return keep;
}
function sam$kotlin_Comparator$0_2(function_0) {
  this.pw_1 = function_0;
}
protoOf(sam$kotlin_Comparator$0_2).a7 = function (a, b) {
  return this.pw_1(a, b);
};
protoOf(sam$kotlin_Comparator$0_2).compare = function (a, b) {
  return this.a7(a, b);
};
protoOf(sam$kotlin_Comparator$0_2).n1 = function () {
  return this.pw_1;
};
protoOf(sam$kotlin_Comparator$0_2).equals = function (other) {
  var tmp;
  if (!(other == null) ? isInterface(other, Comparator) : false) {
    var tmp_0;
    if (!(other == null) ? isInterface(other, FunctionAdapter) : false) {
      tmp_0 = equals(this.n1(), other.n1());
    } else {
      tmp_0 = false;
    }
    tmp = tmp_0;
  } else {
    tmp = false;
  }
  return tmp;
};
protoOf(sam$kotlin_Comparator$0_2).hashCode = function () {
  return hashCode_0(this.n1());
};
function SongMapper$peaks$lambda($x) {
  return function (a, b) {
    // Inline function 'kotlin.comparisons.compareValuesBy' call
    var tmp = $x[b];
    var tmp$ret$2 = $x[a];
    return compareValues(tmp, tmp$ret$2);
  };
}
function SongMapper() {
  SongMapper_instance = this;
  this.zv_1 = 0.8;
  this.aw_1 = 64;
  this.bw_1 = 4.0;
  this.cw_1 = 6.0;
  this.dw_1 = 4.0;
  this.ew_1 = 8;
  this.fw_1 = 6.0;
  this.gw_1 = 16;
  this.hw_1 = 16;
  this.iw_1 = 32;
  this.jw_1 = 0.65;
  this.kw_1 = new Long(4000, 0);
  this.lw_1 = new Long(12000, 0);
  this.mw_1 = new Long(1500, 0);
}
protoOf(SongMapper).qw = function (recorder, durationMs) {
  if (recorder.yv(durationMs) < 0.8)
    return null;
  var s = recorder.xv();
  var tmp;
  var tmp_0;
  var tmp_1 = first(s).fv_1;
  // Inline function 'kotlin.Long.times' call
  var this_0 = new Long(4000, 0);
  var tmp$ret$0 = multiply(this_0, fromInt(2));
  if (compare(tmp_1, tmp$ret$0) <= 0) {
    tmp_0 = compare(subtract(durationMs, last(s).fv_1), new Long(12000, 0)) <= 0;
  } else {
    tmp_0 = false;
  }
  if (tmp_0) {
    var tmp0 = zipWithNext(s);
    var tmp$ret$1;
    $l$block_0: {
      // Inline function 'kotlin.collections.all' call
      var tmp_2;
      if (isInterface(tmp0, Collection)) {
        tmp_2 = tmp0.o();
      } else {
        tmp_2 = false;
      }
      if (tmp_2) {
        tmp$ret$1 = true;
        break $l$block_0;
      }
      var _iterator__ex2g4s = tmp0.j();
      while (_iterator__ex2g4s.k()) {
        var element = _iterator__ex2g4s.l();
        var a = element.i9();
        var b = element.j9();
        if (!(compare(subtract(b.fv_1, a.fv_1), new Long(4000, 0)) < 0)) {
          tmp$ret$1 = false;
          break $l$block_0;
        }
      }
      tmp$ret$1 = true;
    }
    tmp = tmp$ret$1;
  } else {
    tmp = false;
  }
  var whole = tmp;
  return this.rw(s, durationMs, whole);
};
protoOf(SongMapper).rw = function (slots, durationMs, complete) {
  var n = slots.m();
  if (n < 64)
    return null;
  var tmp = 0;
  var tmp_0 = new Float32Array(n);
  while (tmp < n) {
    var tmp_1 = tmp;
    tmp_0[tmp_1] = slots.n(tmp_1).hv_1;
    tmp = tmp + 1 | 0;
  }
  var sub = rel(this, smooth(this, tmp_0, 3));
  var tmp_2 = 0;
  var tmp_3 = new Float32Array(n);
  while (tmp_2 < n) {
    var tmp_4 = tmp_2;
    tmp_3[tmp_4] = slots.n(tmp_4).iv_1;
    tmp_2 = tmp_2 + 1 | 0;
  }
  var air = rel(this, smooth(this, tmp_3, 3));
  var tmp_5 = 0;
  var tmp_6 = new Float32Array(n);
  while (tmp_5 < n) {
    var tmp_7 = tmp_5;
    tmp_6[tmp_7] = slots.n(tmp_7).jv_1;
    tmp_5 = tmp_5 + 1 | 0;
  }
  var pres = rel(this, smooth(this, tmp_6, 3));
  var tmp_8 = 0;
  var tmp_9 = new Float32Array(n);
  while (tmp_8 < n) {
    var tmp_10 = tmp_8;
    var tmp0 = sub[tmp_10];
    // Inline function 'kotlin.math.min' call
    var b = (air[tmp_10] + pres[tmp_10]) / 2.0;
    tmp_9[tmp_10] = Math.min(tmp0, b);
    tmp_8 = tmp_8 + 1 | 0;
  }
  var raw = tmp_9;
  var full = smooth(this, raw, 5);
  var spread = this.ow(full, 0.9) - this.ow(full, 0.1);
  if (spread < 0.15)
    return null;
  var tmp_11 = 0;
  var tmp_12 = new Float32Array(n);
  while (tmp_11 < n) {
    var tmp_13 = tmp_11;
    tmp_12[tmp_13] = (air[tmp_13] + pres[tmp_13]) / 2.0;
    tmp_11 = tmp_11 + 1 | 0;
  }
  var bright = tmp_12;
  var features = ArrayList_init_$Create$();
  var inductionVariable = 0;
  if (inductionVariable < 12)
    do {
      var b_0 = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var tmp_14 = 0;
      var tmp_15 = new Float32Array(n);
      while (tmp_14 < n) {
        var tmp_16 = tmp_14;
        tmp_15[tmp_16] = slots.n(tmp_16).mv_1[b_0];
        tmp_14 = tmp_14 + 1 | 0;
      }
      features.i(rel(this, smooth(this, tmp_15, 3)));
    }
     while (inductionVariable < 12);
  features.i(sub);
  features.i(bright);
  features.i(raw);
  var tmp_17 = 0;
  var tmp_18 = new Float32Array(n);
  while (tmp_17 < n) {
    var tmp_19 = tmp_17;
    tmp_18[tmp_19] = slots.n(tmp_19).kv_1;
    tmp_17 = tmp_17 + 1 | 0;
  }
  features.i(smooth(this, tmp_18, 4));
  var tmp_20 = 0;
  var tmp_21 = new Float32Array(n);
  while (tmp_20 < n) {
    var tmp_22 = tmp_20;
    tmp_21[tmp_22] = slots.n(tmp_22).lv_1;
    tmp_20 = tmp_20 + 1 | 0;
  }
  features.i(smooth(this, tmp_21, 4));
  // Inline function 'kotlin.collections.forEach' call
  var _iterator__ex2g4s = features.j();
  while (_iterator__ex2g4s.k()) {
    var element = _iterator__ex2g4s.l();
    standardize(this, element);
  }
  // Inline function 'kotlin.collections.filter' call
  var tmp0_0 = until(1, n);
  // Inline function 'kotlin.collections.filterTo' call
  var destination = ArrayList_init_$Create$();
  var inductionVariable_0 = tmp0_0.i8_1;
  var last = tmp0_0.j8_1;
  if (inductionVariable_0 <= last)
    do {
      var element_0 = inductionVariable_0;
      inductionVariable_0 = inductionVariable_0 + 1 | 0;
      var it = element_0;
      if (slots.n(it).nv_1.equals(SongPart_DROP_getInstance()) && !slots.n(it - 1 | 0).nv_1.equals(SongPart_DROP_getInstance())) {
        destination.i(element_0);
      }
    }
     while (!(element_0 === last));
  var hits = destination;
  // Inline function 'kotlin.collections.filter' call
  var tmp0_1 = until(1, n);
  // Inline function 'kotlin.collections.filterTo' call
  var destination_0 = ArrayList_init_$Create$();
  var inductionVariable_1 = tmp0_1.i8_1;
  var last_0 = tmp0_1.j8_1;
  if (inductionVariable_1 <= last_0)
    do {
      var element_1 = inductionVariable_1;
      inductionVariable_1 = inductionVariable_1 + 1 | 0;
      var it_0 = element_1;
      if (!slots.n(it_0).nv_1.equals(SongPart_DROP_getInstance()) && slots.n(it_0 - 1 | 0).nv_1.equals(SongPart_DROP_getInstance())) {
        destination_0.i(element_1);
      }
    }
     while (!(element_1 === last_0));
  var leaves = destination_0;
  var n8 = novelty(this, features, 8);
  var n16 = novelty(this, features, 16);
  var tmp_23 = plus(plus(listOf_0([0, n]), hits), leaves);
  var tmp_24 = 0;
  var tmp_25 = new Float32Array(n);
  while (tmp_24 < n) {
    var tmp_26 = tmp_24;
    tmp_25[tmp_26] = n8[tmp_26] + 0.5 * n16[tmp_26];
    tmp_24 = tmp_24 + 1 | 0;
  }
  var cuts = sorted_0(distinct(plus(tmp_23, peaks(this, tmp_25, 8, 0.5))));
  var drops = segments(this, cuts, full, raw, spread, toSet_0(hits));
  return toMap(this, slots, drops, durationMs, complete);
};
protoOf(SongMapper).sw = function (old, fresh) {
  if (old == null)
    return fresh;
  var mine = old.vu();
  if (!(mine == null))
    return old.ni_1 && !old.uu() ? old : new SongMap(fresh.mi_1, fresh.ni_1, fresh.tu(mine).oi_1);
  var a = old.ri_1;
  var b = fresh.ri_1;
  var tmp$ret$0;
  $l$block: {
    // Inline function 'kotlin.collections.count' call
    var tmp;
    if (isInterface(b, Collection)) {
      tmp = b.o();
    } else {
      tmp = false;
    }
    if (tmp) {
      tmp$ret$0 = 0;
      break $l$block;
    }
    var count = 0;
    var _iterator__ex2g4s = b.j();
    while (_iterator__ex2g4s.k()) {
      var element = _iterator__ex2g4s.l();
      var tmp$ret$2;
      $l$block_1: {
        // Inline function 'kotlin.collections.any' call
        var tmp_0;
        if (isInterface(a, Collection)) {
          tmp_0 = a.o();
        } else {
          tmp_0 = false;
        }
        if (tmp_0) {
          tmp$ret$2 = false;
          break $l$block_1;
        }
        var _iterator__ex2g4s_0 = a.j();
        while (_iterator__ex2g4s_0.k()) {
          var element_0 = _iterator__ex2g4s_0.l();
          if (compare(abs_0(subtract(element_0, element)), new Long(1500, 0)) <= 0) {
            tmp$ret$2 = true;
            break $l$block_1;
          }
        }
        tmp$ret$2 = false;
      }
      if (tmp$ret$2) {
        count = count + 1 | 0;
        checkCountOverflow(count);
      }
    }
    tmp$ret$0 = count;
  }
  var agree = tmp$ret$0;
  var tmp0 = a.m();
  // Inline function 'kotlin.math.max' call
  var b_0 = b.m();
  var all = Math.max(tmp0, b_0);
  var tmp_1;
  if (all === 0 || agree === all) {
    // Inline function 'kotlin.collections.maxOf' call
    var iterator = old.oi_1.j();
    if (!iterator.k())
      throw NoSuchElementException_init_$Create$();
    var maxValue = iterator.l().fu_1;
    while (iterator.k()) {
      var v = iterator.l().fu_1;
      // Inline function 'kotlin.comparisons.maxOf' call
      var a_0 = maxValue;
      maxValue = Math.max(a_0, v);
    }
    var tmp$ret$5 = maxValue;
    tmp_1 = coerceAtMost_0(tmp$ret$5 + 0.15, 0.95);
  } else {
    tmp_1 = 0.5;
  }
  var conf = tmp_1;
  // Inline function 'kotlin.collections.map' call
  var this_0 = fresh.oi_1;
  // Inline function 'kotlin.collections.mapTo' call
  var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
  var _iterator__ex2g4s_1 = this_0.j();
  while (_iterator__ex2g4s_1.k()) {
    var item = _iterator__ex2g4s_1.l();
    var tmp$ret$11 = item.iu(VOID, VOID, VOID, VOID, conf);
    destination.i(tmp$ret$11);
  }
  return new SongMap(fresh.mi_1, fresh.ni_1, destination);
};
protoOf(SongMapper).ow = function (x, p) {
  // Inline function 'kotlin.collections.copyOf' call
  // Inline function 'kotlin.js.asDynamic' call
  // Inline function 'kotlin.also' call
  var this_0 = x.slice();
  sort(this_0);
  var s = this_0;
  var at = p * (s.length - 1 | 0);
  var lo = numberToInt(at);
  var tmp0 = lo + 1 | 0;
  // Inline function 'kotlin.math.min' call
  var b = s.length - 1 | 0;
  var hi = Math.min(tmp0, b);
  return s[lo] + (s[hi] - s[lo]) * (at - lo);
};
protoOf(SongMapper).nw = function (x) {
  // Inline function 'kotlin.collections.copyOf' call
  // Inline function 'kotlin.js.asDynamic' call
  // Inline function 'kotlin.also' call
  var this_0 = x.slice();
  sort(this_0);
  var v = this_0;
  var total = sum(v);
  var left = 0.0;
  var best = -1.0;
  var thr = v[v.length / 2 | 0];
  var inductionVariable = 1;
  var last = v.length;
  if (inductionVariable < last)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      left = left + v[i - 1 | 0];
      var m0 = left / i;
      var m1 = (total - left) / (v.length - i | 0);
      var between = i * (v.length - i | 0) * (m0 - m1) * (m0 - m1);
      if (between > best) {
        best = between;
        thr = (v[i - 1 | 0] + v[i]) / 2.0;
      }
    }
     while (inductionVariable < last);
  return thr;
};
var SongMapper_instance;
function SongMapper_getInstance() {
  if (SongMapper_instance == null)
    new SongMapper();
  return SongMapper_instance;
}
function VocalStartAligner() {
  this.tw_1 = 0;
  this.uw_1 = false;
  this.vw_1 = new Long(-1, -1);
  this.ww_1 = new Long(-1, -1);
  this.xw_1 = new Long(-1, -1);
  this.yw_1 = false;
}
protoOf(VocalStartAligner).na = function () {
  this.tw_1 = 0;
  this.uw_1 = false;
  this.vw_1 = new Long(-1, -1);
  this.ww_1 = new Long(-1, -1);
  this.xw_1 = new Long(-1, -1);
  this.yw_1 = false;
};
protoOf(VocalStartAligner).zw = function (positionMs, firstLineMs, vocal, vocalHit, screech) {
  if (this.uw_1 || compare(firstLineMs, new Long(0, 0)) < 0)
    return this.tw_1;
  if (compare(this.xw_1, new Long(0, 0)) >= 0 && compare(abs_0(subtract(positionMs, this.xw_1)), new Long(1500, 0)) > 0) {
    this.uw_1 = true;
    return this.tw_1;
  }
  this.xw_1 = positionMs;
  var hit = vocalHit >= 0.8;
  var credible = vocal >= 0.35 && screech < 0.25;
  var onset = hit && !this.yw_1 && credible;
  this.yw_1 = hit;
  if (compare(positionMs, subtract(firstLineMs, new Long(600, 0))) < 0)
    return this.tw_1;
  if (compare(positionMs, add(firstLineMs, new Long(4500, 0))) > 0) {
    this.uw_1 = true;
    return this.tw_1;
  }
  if (compare(positionMs, add(firstLineMs, new Long(350, 0))) <= 0 && credible && (onset || vocal >= 0.6)) {
    this.uw_1 = true;
    return this.tw_1;
  }
  if (compare(positionMs, add(firstLineMs, new Long(350, 0))) < 0)
    return this.tw_1;
  if (compare(this.vw_1, new Long(0, 0)) < 0) {
    if (onset)
      this.vw_1 = positionMs;
    return this.tw_1;
  }
  if (vocal >= 0.65 && screech < 0.25) {
    if (compare(this.ww_1, new Long(0, 0)) < 0)
      this.ww_1 = positionMs;
  } else
    this.ww_1 = new Long(-1, -1);
  var tmp;
  if (onset) {
    var containsArg = subtract(positionMs, this.vw_1);
    tmp = compare(new Long(120, 0), containsArg) <= 0 ? compare(containsArg, new Long(1200, 0)) <= 0 : false;
  } else {
    tmp = false;
  }
  var secondOnset = tmp;
  var sustainedVoice = compare(this.ww_1, new Long(0, 0)) >= 0 && compare(subtract(positionMs, this.ww_1), new Long(250, 0)) >= 0;
  if (secondOnset || sustainedVoice) {
    this.tw_1 = convertToInt(coerceIn(subtract(this.vw_1, firstLineMs), new Long(0, 0), new Long(4000, 0)));
    this.uw_1 = true;
  } else if (compare(subtract(positionMs, this.vw_1), new Long(1200, 0)) > 0) {
    this.vw_1 = new Long(-1, -1);
    this.ww_1 = new Long(-1, -1);
  }
  return this.tw_1;
};
function volumeGain(volume) {
  // Inline function 'kotlin.math.pow' call
  var this_0 = coerceIn_0(volume, 0.0, 1.0);
  return 0.35 + 0.65 * Math.pow(this_0, 1.5);
}
function maxVolumeBoost(volume) {
  return 1.0 + (1.0 / 0.7 - 1.0) * coerceIn_0((volume - 0.9) / 0.1, 0.0, 1.0);
}
function loudRamp(volume) {
  return coerceIn_0((volume - 0.7) / 0.3, 0.0, 1.0);
}
function loudness(volume) {
  return coerceIn_0((volume - 0.75) / 0.25, 0.0, 1.0);
}
function GenreLook(kick, spike, particles, shake, strobe, swayX, swayRot, bounceY, warmth) {
  kick = kick === VOID ? null : kick;
  spike = spike === VOID ? 1.0 : spike;
  particles = particles === VOID ? 1.0 : particles;
  shake = shake === VOID ? 1.0 : shake;
  strobe = strobe === VOID ? 1.0 : strobe;
  swayX = swayX === VOID ? 0.0 : swayX;
  swayRot = swayRot === VOID ? 0.0 : swayRot;
  bounceY = bounceY === VOID ? 0.0 : bounceY;
  warmth = warmth === VOID ? 0.0 : warmth;
  this.ax_1 = kick;
  this.bx_1 = spike;
  this.cx_1 = particles;
  this.dx_1 = shake;
  this.ex_1 = strobe;
  this.fx_1 = swayX;
  this.gx_1 = swayRot;
  this.hx_1 = bounceY;
  this.ix_1 = warmth;
}
protoOf(GenreLook).toString = function () {
  return 'GenreLook(kick=' + this.ax_1 + ', spike=' + this.bx_1 + ', particles=' + this.cx_1 + ', shake=' + this.dx_1 + ', strobe=' + this.ex_1 + ', swayX=' + this.fx_1 + ', swayRot=' + this.gx_1 + ', bounceY=' + this.hx_1 + ', warmth=' + this.ix_1 + ')';
};
protoOf(GenreLook).hashCode = function () {
  var result = this.ax_1 == null ? 0 : getNumberHashCode(this.ax_1);
  result = imul_0(result, 31) + getNumberHashCode(this.bx_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.cx_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.dx_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.ex_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.fx_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.gx_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.hx_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.ix_1) | 0;
  return result;
};
protoOf(GenreLook).equals = function (other) {
  if (this === other)
    return true;
  if (!(other instanceof GenreLook))
    return false;
  if (!equals(this.ax_1, other.ax_1))
    return false;
  if (!equals(this.bx_1, other.bx_1))
    return false;
  if (!equals(this.cx_1, other.cx_1))
    return false;
  if (!equals(this.dx_1, other.dx_1))
    return false;
  if (!equals(this.ex_1, other.ex_1))
    return false;
  if (!equals(this.fx_1, other.fx_1))
    return false;
  if (!equals(this.gx_1, other.gx_1))
    return false;
  if (!equals(this.hx_1, other.hx_1))
    return false;
  if (!equals(this.ix_1, other.ix_1))
    return false;
  return true;
};
function GenreRules() {
  this.jx_1 = 0.25;
}
protoOf(GenreRules).kx = function (f, now) {
  var p = f.pb_1;
  if (p <= 0.0 || compare(f.ob_1, new Long(0, 0)) <= 0 || toNumber(subtract(now, f.ob_1)) > p * 2.0)
    return null;
  // Inline function 'kotlin.Long.div' call
  var this_0 = subtract(now, f.ob_1);
  return (toNumber(this_0) / p % 1.0 + 1.0) % 1.0;
};
protoOf(GenreRules).lx = function (f, now) {
  var tmp0_safe_receiver = this.kx(f, now);
  var tmp;
  if (tmp0_safe_receiver == null) {
    tmp = null;
  } else {
    // Inline function 'kotlin.let' call
    tmp = ((f.nb_1 % 2 | 0) + tmp0_safe_receiver) / 2.0;
  }
  return tmp;
};
protoOf(GenreRules).mx = function (genre, edm, f, halfPulse, fullPulse, now) {
  var tmp;
  switch (genre.e1_1) {
    case 1:
      var strong = coerceIn_0((f.ta_1 - 0.55) / 0.3, 0.0, 1.0) * coerceAtMost_0(0.5 + f.gb_1, 1.0);
      tmp = new GenreLook((halfPulse == null ? f.ua_1 : halfPulse) * strong, VOID, 1.0 + 0.6 * f.ab_1, VOID, 0.0);
      break;
    case 6:
      var ph = this.lx(f, now);
      var tmp_0;
      if (ph == null) {
        tmp_0 = 0.0;
      } else {
        // Inline function 'kotlin.math.sin' call
        var x = 2.0 * 3.141592653589793 * ph;
        tmp_0 = Math.sin(x) * (0.6 + 0.4 * coerceIn_0(f.tb_1, 0.0, 1.0));
      }

      var s = tmp_0;
      var tmp2_swayRot = 0.5 * s;
      tmp = new GenreLook(VOID, VOID, VOID, 0.0, 0.0, s, tmp2_swayRot, VOID, 1.0);
      break;
    case 7:
      var ph_0 = this.lx(f, now);
      var tmp4_bounceY = fullPulse == null ? f.ua_1 : fullPulse;
      var tmp_1;
      if (ph_0 == null) {
        tmp_1 = 0.0;
      } else {
        // Inline function 'kotlin.math.sin' call
        var x_0 = 2.0 * 3.141592653589793 * ph_0;
        tmp_1 = 0.6 * Math.sin(x_0);
      }

      var tmp5_swayX = tmp_1;
      tmp = new GenreLook(VOID, VOID, VOID, 0.0, 0.0, tmp5_swayX, VOID, tmp4_bounceY, 0.7);
      break;
    case 5:
      tmp = new GenreLook(VOID, VOID, VOID, 0.0, 0.0);
      break;
    case 3:
      tmp = edm == null ? new GenreLook() : new GenreLook(edm.qx_1 ? halfPulse : null, edm.tx_1, edm.rx_1, edm.sx_1, edm.ux_1);
      break;
    default:
      tmp = new GenreLook();
      break;
  }
  return tmp;
};
protoOf(GenreRules).vx = function (strength) {
  return 0.4 + 1.2 * coerceIn_0(strength, 0.0, 1.0);
};
var GenreRules_instance;
function GenreRules_getInstance() {
  return GenreRules_instance;
}
function get_SPEC() {
  _init_properties_Fmt_js_kt__oh89cm();
  return SPEC;
}
var SPEC;
function fmt(_this__u8e3s4, args) {
  _init_properties_Fmt_js_kt__oh89cm();
  var i = {_v: 0};
  var tmp = get_SPEC();
  return tmp.b6(_this__u8e3s4, fmt$lambda(args, i));
}
function fixed(v, digits) {
  _init_properties_Fmt_js_kt__oh89cm();
  // Inline function 'kotlin.math.pow' call
  var scale = Math.pow(10.0, digits);
  // Inline function 'kotlin.math.abs' call
  var tmp$ret$1 = Math.abs(v);
  var n = roundToLong(tmp$ret$1 * scale);
  var whole = divide(n, numberToLong(scale));
  var frac = padStart(modulo(n, numberToLong(scale)).toString(), digits, _Char___init__impl__6a9atx(48));
  var sign = v < 0 && !equalsLong(n, new Long(0, 0)) ? '-' : '';
  return digits === 0 ? sign + whole.toString() : sign + whole.toString() + '.' + frac;
}
function fmt$lambda($args, $i) {
  return function (m) {
    var plus = m.y6().n(1) === '+';
    var digits = toIntOrNull(m.y6().n(2));
    var tmp;
    switch (m.y6().n(3)) {
      case '%':
        tmp = '%';
        break;
      case 'f':
        var _unary__edvuaz = $i._v;
        $i._v = _unary__edvuaz + 1 | 0;
        var tmp_0 = getOrNull($args, _unary__edvuaz);
        var tmp1_safe_receiver = isNumber(tmp_0) ? tmp_0 : null;
        var tmp2_elvis_lhs = tmp1_safe_receiver == null ? null : numberToDouble(tmp1_safe_receiver);
        var v = tmp2_elvis_lhs == null ? 0.0 : tmp2_elvis_lhs;
        var text = fixed(v, digits == null ? 6 : digits);
        tmp = plus && v >= 0 ? '+' + text : text;
        break;
      case 'd':
        var _unary__edvuaz_0 = $i._v;
        $i._v = _unary__edvuaz_0 + 1 | 0;
        var tmp_1 = getOrNull($args, _unary__edvuaz_0);
        var tmp4_safe_receiver = isNumber(tmp_1) ? tmp_1 : null;
        var tmp5_elvis_lhs = tmp4_safe_receiver == null ? null : numberToLong(tmp4_safe_receiver);
        var v_0 = tmp5_elvis_lhs == null ? new Long(0, 0) : tmp5_elvis_lhs;
        tmp = plus && compare(v_0, new Long(0, 0)) >= 0 ? '+' + v_0.toString() : v_0.toString();
        break;
      default:
        var _unary__edvuaz_1 = $i._v;
        $i._v = _unary__edvuaz_1 + 1 | 0;
        tmp = toString_0(getOrNull($args, _unary__edvuaz_1));
        break;
    }
    return tmp;
  };
}
var properties_initialized_Fmt_js_kt_84k3ck;
function _init_properties_Fmt_js_kt__oh89cm() {
  if (!properties_initialized_Fmt_js_kt_84k3ck) {
    properties_initialized_Fmt_js_kt_84k3ck = true;
    SPEC = Regex_init_$Create$_0('%([+]?)(?:\\.(\\d+))?([dsbf%])');
  }
}
function raveCoreVersion() {
  return 1;
}
function _get_strength__jhduay($this) {
  var tmp0_elvis_lhs = $this.ty_1;
  return tmp0_elvis_lhs == null ? 0.5 : tmp0_elvis_lhs;
}
function tick$blend(mix, a, b) {
  return a + (b - a) * mix;
}
function tick$subMul(hsW, x) {
  return 1.0 + (x - 1.0) * hsW;
}
function tick$eased(dt, from, goal, attackS, releaseS) {
  var tmp = goal - from;
  // Inline function 'kotlin.math.exp' call
  var x = -dt / (goal > from ? attackS : releaseS);
  return from + tmp * (1.0 - Math.exp(x));
}
function WebPartyEngine(fftSize) {
  fftSize = fftSize === VOID ? 2048 : fftSize;
  this.wx_1 = new PcmFft(fftSize);
  this.xx_1 = new HardstyleAudio();
  this.yx_1 = new GenreDetector();
  this.zx_1 = new HardstyleStructure();
  this.ay_1 = new SongListener();
  this.by_1 = new HardstyleStructure();
  this.cy_1 = new SongMapRecorder();
  this.dy_1 = new HardSubDetector();
  this.ey_1 = new BeatClock();
  this.fy_1 = new BeatClock();
  this.gy_1 = new FlashBudget();
  this.hy_1 = Random_0(7);
  this.iy_1 = new HardstyleFrame();
  this.jy_1 = new Long(0, 0);
  this.ky_1 = new HardstyleFrame();
  this.ly_1 = new Float32Array(48);
  this.my_1 = 0.0;
  this.ny_1 = new OrbGeometry();
  this.oy_1 = new Float32Array(96);
  this.py_1 = 0.0;
  this.qy_1 = 0.0;
  this.ry_1 = 0.0;
  this.sy_1 = 1.0;
  this.ty_1 = null;
  this.uy_1 = null;
  this.vy_1 = HardSub_RAW_getInstance();
  this.wy_1 = 0.0;
  this.xy_1 = SongPart_INTRO_getInstance();
  this.yy_1 = new Long(0, 0);
  this.zy_1 = false;
  this.az_1 = new Long(-10000, -1);
  this.bz_1 = new Long(-10000, -1);
  this.cz_1 = 0;
  this.dz_1 = new PartySettings();
  this.ez_1 = 0.0;
  this.genre = 'HARDSTYLE';
  this.genreLabel = Genre_HARDSTYLE_getInstance().ec_1;
  this.genreAnnouncedAt = 0.0;
  this.partName = 'INTRO';
  this.partLabel = '';
  this.partLabelAt = 0.0;
  this.vibe = 1.0;
  this.vibeLive = 0.0;
  this.vibeAuto = true;
  this.rockness = 0.1;
  this.phaseLevel = 1.0;
  this.visualTime = 0.0;
  this.audioIntensity = 0.0;
  this.dropLook = 0;
  this.warmth = 0.0;
  this.dip = 0.0;
  this.dropHit = 0.0;
  this.breath = 0.0;
  this.grade = 0.0;
  this.shakeX = 0.0;
  this.shakeY = 0.0;
  this.shakeRotation = 0.0;
  this.bounceY = 0.0;
  this.aberration = 0.0;
  this.strobe = 0.0;
  this.strobeColor = 0;
  this.heavyFlash = 0.0;
  this.partyHit = 0.0;
  this.subGlow = 0.0;
  this.screechTint = 0.0;
  this.flashesPerSecond = 0;
  this.spike = 1.0;
  this.particles = 1.0;
  this.shakeAmount = 1.0;
  this.strobeAmount = 0.0;
  this.density = 1.0;
  this.softness = 1.0;
  this.dropOn = false;
  this.particleDrift = 1.0;
  this.edgeGlow = 0.0;
  this.fz_1 = 0.0;
  this.hearing = false;
  this.coverScale = 1.0;
  this.gz_1 = new KokoShow();
}
protoOf(WebPartyEngine).hz = function () {
  return this.wx_1.kr_1;
};
protoOf(WebPartyEngine).iz = function () {
  return this.genre;
};
protoOf(WebPartyEngine).jz = function () {
  return this.genreLabel;
};
protoOf(WebPartyEngine).kz = function () {
  return this.genreAnnouncedAt;
};
protoOf(WebPartyEngine).lz = function () {
  return this.partName;
};
protoOf(WebPartyEngine).mz = function () {
  return this.partLabel;
};
protoOf(WebPartyEngine).nz = function () {
  return this.partLabelAt;
};
protoOf(WebPartyEngine).oz = function () {
  return this.vibe;
};
protoOf(WebPartyEngine).pz = function () {
  return this.vibeLive;
};
protoOf(WebPartyEngine).qz = function () {
  return this.vibeAuto;
};
protoOf(WebPartyEngine).rz = function () {
  return this.rockness;
};
protoOf(WebPartyEngine).sz = function () {
  return this.phaseLevel;
};
protoOf(WebPartyEngine).tz = function () {
  return this.visualTime;
};
protoOf(WebPartyEngine).uz = function () {
  return this.audioIntensity;
};
protoOf(WebPartyEngine).vz = function () {
  return this.dropLook;
};
protoOf(WebPartyEngine).wz = function () {
  return this.warmth;
};
protoOf(WebPartyEngine).xz = function () {
  return this.dip;
};
protoOf(WebPartyEngine).yz = function () {
  return this.dropHit;
};
protoOf(WebPartyEngine).zz = function () {
  return this.breath;
};
protoOf(WebPartyEngine).a10 = function () {
  return this.grade;
};
protoOf(WebPartyEngine).b10 = function () {
  return this.shakeX;
};
protoOf(WebPartyEngine).c10 = function () {
  return this.shakeY;
};
protoOf(WebPartyEngine).d10 = function () {
  return this.shakeRotation;
};
protoOf(WebPartyEngine).e10 = function () {
  return this.bounceY;
};
protoOf(WebPartyEngine).f10 = function () {
  return this.aberration;
};
protoOf(WebPartyEngine).fr = function () {
  return this.strobe;
};
protoOf(WebPartyEngine).g10 = function () {
  return this.strobeColor;
};
protoOf(WebPartyEngine).h10 = function () {
  return this.heavyFlash;
};
protoOf(WebPartyEngine).i10 = function () {
  return this.partyHit;
};
protoOf(WebPartyEngine).j10 = function () {
  return this.subGlow;
};
protoOf(WebPartyEngine).k10 = function () {
  return this.screechTint;
};
protoOf(WebPartyEngine).l10 = function () {
  return this.flashesPerSecond;
};
protoOf(WebPartyEngine).m10 = function () {
  return this.spike;
};
protoOf(WebPartyEngine).n10 = function () {
  return this.particles;
};
protoOf(WebPartyEngine).o10 = function () {
  return this.shakeAmount;
};
protoOf(WebPartyEngine).p10 = function () {
  return this.strobeAmount;
};
protoOf(WebPartyEngine).q10 = function () {
  return this.density;
};
protoOf(WebPartyEngine).r10 = function () {
  return this.softness;
};
protoOf(WebPartyEngine).s10 = function () {
  return this.dropOn;
};
protoOf(WebPartyEngine).t10 = function () {
  return this.particleDrift;
};
protoOf(WebPartyEngine).u10 = function () {
  return 60;
};
protoOf(WebPartyEngine).v10 = function () {
  return 120;
};
protoOf(WebPartyEngine).dr = function () {
  return convertToInt(this.dz_1.dr());
};
protoOf(WebPartyEngine).w10 = function () {
  // Inline function 'kotlin.collections.map' call
  var this_0 = get_entries_1();
  // Inline function 'kotlin.collections.mapTo' call
  var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
  var _iterator__ex2g4s = this_0.j();
  while (_iterator__ex2g4s.k()) {
    var item = _iterator__ex2g4s.l();
    var tmp$ret$2 = item.pq_1;
    destination.i(tmp$ret$2);
  }
  // Inline function 'kotlin.collections.toTypedArray' call
  return copyToArray(destination);
};
protoOf(WebPartyEngine).setPartyFx = function (key, value) {
  var tmp0_safe_receiver = Companion_instance_12.mq(key);
  if (tmp0_safe_receiver == null)
    null;
  else {
    // Inline function 'kotlin.let' call
    this.dz_1.zq(tmp0_safe_receiver, value);
  }
};
protoOf(WebPartyEngine).partyFx = function (key) {
  var tmp0_safe_receiver = Companion_instance_12.mq(key);
  var tmp;
  if (tmp0_safe_receiver == null) {
    tmp = null;
  } else {
    // Inline function 'kotlin.let' call
    tmp = this.dz_1.yq(tmp0_safe_receiver);
  }
  var tmp1_elvis_lhs = tmp;
  return tmp1_elvis_lhs == null ? 1.0 : tmp1_elvis_lhs;
};
protoOf(WebPartyEngine).partyFxDefault = function (key) {
  var tmp0_safe_receiver = Companion_instance_12.mq(key);
  var tmp1_elvis_lhs = tmp0_safe_receiver == null ? null : tmp0_safe_receiver.tq_1;
  return tmp1_elvis_lhs == null ? 1.0 : tmp1_elvis_lhs;
};
protoOf(WebPartyEngine).resetPartyFx = function () {
  return this.dz_1.na();
};
protoOf(WebPartyEngine).partyFxFromSlider = function (key, position) {
  var tmp0_safe_receiver = Companion_instance_12.mq(key);
  var tmp1_elvis_lhs = tmp0_safe_receiver == null ? null : tmp0_safe_receiver.vq(position);
  return tmp1_elvis_lhs == null ? 1.0 : tmp1_elvis_lhs;
};
protoOf(WebPartyEngine).partyFxToSlider = function (key, value) {
  var tmp0_safe_receiver = Companion_instance_12.mq(key);
  var tmp1_elvis_lhs = tmp0_safe_receiver == null ? null : tmp0_safe_receiver.wq(value);
  return tmp1_elvis_lhs == null ? 0.5 : tmp1_elvis_lhs;
};
protoOf(WebPartyEngine).x10 = function (value, key) {
  return partyFxText(value, Companion_instance_12.mq(key));
};
protoOf(WebPartyEngine).partyFxText = function (value, key, $super) {
  key = key === VOID ? '' : key;
  return $super === VOID ? this.x10(value, key) : $super.x10.call(this, value, key);
};
protoOf(WebPartyEngine).y10 = function () {
  return this.edgeGlow;
};
protoOf(WebPartyEngine).z10 = function () {
  return 0.03;
};
protoOf(WebPartyEngine).a11 = function () {
  return 32.0;
};
protoOf(WebPartyEngine).b11 = function () {
  return 3.4;
};
protoOf(WebPartyEngine).c11 = function () {
  return 2.5;
};
protoOf(WebPartyEngine).d11 = function () {
  return 0.12;
};
protoOf(WebPartyEngine).e11 = function () {
  return 0.3;
};
protoOf(WebPartyEngine).f11 = function () {
  return 0.1;
};
protoOf(WebPartyEngine).g11 = function () {
  return 0.3;
};
protoOf(WebPartyEngine).h11 = function () {
  return 40.0;
};
protoOf(WebPartyEngine).i11 = function () {
  return 24.0;
};
protoOf(WebPartyEngine).j11 = function () {
  return 0.42;
};
protoOf(WebPartyEngine).k11 = function () {
  return 4.0;
};
protoOf(WebPartyEngine).l11 = function () {
  return 16.0;
};
protoOf(WebPartyEngine).m11 = function () {
  return 7;
};
protoOf(WebPartyEngine).n11 = function () {
  return 3;
};
protoOf(WebPartyEngine).o11 = function () {
  return 0.3;
};
protoOf(WebPartyEngine).p11 = function () {
  return 0.35;
};
protoOf(WebPartyEngine).q11 = function () {
  return 0.6;
};
protoOf(WebPartyEngine).r11 = function () {
  return 0.09;
};
protoOf(WebPartyEngine).s11 = function () {
  return 0.45;
};
protoOf(WebPartyEngine).t11 = function () {
  return 0.3;
};
protoOf(WebPartyEngine).u11 = function () {
  return 1900;
};
protoOf(WebPartyEngine).v11 = function () {
  return 0.75;
};
protoOf(WebPartyEngine).br = function () {
  return this.dz_1.br();
};
protoOf(WebPartyEngine).cr = function () {
  return this.dz_1.cr();
};
protoOf(WebPartyEngine).ar = function () {
  return this.dz_1.ar();
};
protoOf(WebPartyEngine).w11 = function () {
  return 0.6;
};
protoOf(WebPartyEngine).x11 = function () {
  return 0.5;
};
protoOf(WebPartyEngine).y11 = function () {
  return 0.72;
};
protoOf(WebPartyEngine).z11 = function () {
  return 1.2;
};
protoOf(WebPartyEngine).a12 = function () {
  return 0.96;
};
protoOf(WebPartyEngine).b12 = function () {
  return 1.25;
};
protoOf(WebPartyEngine).c12 = function () {
  return 12.0;
};
protoOf(WebPartyEngine).d12 = function () {
  return 1.2;
};
protoOf(WebPartyEngine).e12 = function () {
  return 0.22;
};
protoOf(WebPartyEngine).f12 = function () {
  return 0.85;
};
protoOf(WebPartyEngine).g12 = function () {
  return 0.3;
};
protoOf(WebPartyEngine).h12 = function () {
  return 0.17;
};
protoOf(WebPartyEngine).i12 = function () {
  return 0.7;
};
protoOf(WebPartyEngine).j12 = function () {
  return 0.35;
};
protoOf(WebPartyEngine).k12 = function () {
  return 0.3;
};
protoOf(WebPartyEngine).l12 = function () {
  return 0.45;
};
protoOf(WebPartyEngine).m12 = function () {
  return 8;
};
protoOf(WebPartyEngine).n12 = function () {
  return 0.72;
};
protoOf(WebPartyEngine).o12 = function () {
  return 0.35;
};
protoOf(WebPartyEngine).p12 = function () {
  return 0.5;
};
protoOf(WebPartyEngine).q12 = function () {
  return 0.04;
};
protoOf(WebPartyEngine).r12 = function () {
  return 2.2;
};
protoOf(WebPartyEngine).s12 = function () {
  return 7.0;
};
protoOf(WebPartyEngine).t12 = function () {
  return 3.0;
};
protoOf(WebPartyEngine).u12 = function () {
  return 9;
};
protoOf(WebPartyEngine).v12 = function () {
  return 0.25;
};
protoOf(WebPartyEngine).w12 = function () {
  return 9.0;
};
protoOf(WebPartyEngine).x12 = function () {
  return 1.0;
};
protoOf(WebPartyEngine).y12 = function () {
  return 0.9;
};
protoOf(WebPartyEngine).auraLayerAlpha = function (layer) {
  return auraLayerAlpha(layer, this.dz_1.ir());
};
protoOf(WebPartyEngine).auraLayerColorShift = function (layer) {
  return auraLayerColorShift(layer);
};
protoOf(WebPartyEngine).auraLayerDrift = function (layer) {
  return auraLayerDrift(layer);
};
protoOf(WebPartyEngine).z12 = function () {
  return 2;
};
protoOf(WebPartyEngine).a13 = function () {
  return 11.0;
};
protoOf(WebPartyEngine).b13 = function () {
  return 16775404;
};
protoOf(WebPartyEngine).c13 = function () {
  return 0.22;
};
protoOf(WebPartyEngine).d13 = function () {
  return 0.33;
};
protoOf(WebPartyEngine).e13 = function () {
  return 56;
};
protoOf(WebPartyEngine).f13 = function () {
  return 1.3;
};
protoOf(WebPartyEngine).g13 = function () {
  return auraBloomBlurDp(this.dz_1.ir());
};
protoOf(WebPartyEngine).h13 = function () {
  return 9.0;
};
protoOf(WebPartyEngine).i13 = function () {
  return 2.5;
};
protoOf(WebPartyEngine).j13 = function () {
  return 1;
};
protoOf(WebPartyEngine).k13 = function () {
  return auraBloomBackAlpha(this.dz_1.ir());
};
protoOf(WebPartyEngine).l13 = function () {
  return auraBloomBackOpen(this.dz_1.ir());
};
protoOf(WebPartyEngine).m13 = function () {
  return 0;
};
protoOf(WebPartyEngine).n13 = function () {
  return 0.45;
};
protoOf(WebPartyEngine).o13 = function () {
  return 0.25;
};
protoOf(WebPartyEngine).p13 = function () {
  return 0.6;
};
protoOf(WebPartyEngine).q13 = function () {
  return 4.0;
};
protoOf(WebPartyEngine).r13 = function () {
  return 0.85999995;
};
protoOf(WebPartyEngine).s13 = function () {
  return this.hearing;
};
protoOf(WebPartyEngine).t13 = function () {
  return this.ay_1.ds_1.d1_1;
};
protoOf(WebPartyEngine).u13 = function () {
  return this.ay_1.hs_1;
};
protoOf(WebPartyEngine).v13 = function () {
  return this.ay_1.is_1;
};
protoOf(WebPartyEngine).w13 = function () {
  return this.ay_1.js_1;
};
protoOf(WebPartyEngine).x13 = function () {
  return this.ay_1.ms_1;
};
protoOf(WebPartyEngine).y13 = function () {
  return this.ay_1.ps_1;
};
protoOf(WebPartyEngine).z13 = function () {
  return this.ay_1.ks_1;
};
protoOf(WebPartyEngine).a14 = function () {
  return this.ay_1.au();
};
protoOf(WebPartyEngine).zt = function () {
  return this.ay_1.zt();
};
protoOf(WebPartyEngine).b14 = function () {
  return this.ay_1.os_1;
};
protoOf(WebPartyEngine).c14 = function () {
  return this.ay_1.ls_1;
};
protoOf(WebPartyEngine).d14 = function () {
  return this.ay_1.ss_1;
};
protoOf(WebPartyEngine).e14 = function () {
  // Inline function 'kotlin.collections.toTypedArray' call
  var this_0 = get_LISTENER_FEATURES();
  return copyToArray(this_0);
};
protoOf(WebPartyEngine).f14 = function () {
  return this.ay_1.ns_1;
};
protoOf(WebPartyEngine).g14 = function () {
  var tmp = 0;
  var tmp_0 = BuildUpModel_getInstance().m();
  var tmp_1 = new Float32Array(tmp_0);
  while (tmp < tmp_0) {
    var tmp_2 = tmp;
    tmp_1[tmp_2] = BuildUpModel_getInstance().p9(this.ay_1.ns_1, tmp_2);
    tmp = tmp + 1 | 0;
  }
  return tmp_1;
};
protoOf(WebPartyEngine).h14 = function () {
  return BuildUpModel_getInstance().q9();
};
protoOf(WebPartyEngine).i14 = function () {
  var tmp = 0;
  var tmp_0 = BuildUpModel_getInstance().m();
  var tmp_1 = new Float32Array(tmp_0);
  while (tmp < tmp_0) {
    var tmp_2 = tmp;
    tmp_1[tmp_2] = BuildUpModel_getInstance().r9(tmp_2);
    tmp = tmp + 1 | 0;
  }
  return tmp_1;
};
protoOf(WebPartyEngine).j14 = function () {
  var tmp = 0;
  var tmp_0 = BuildUpModel_getInstance().m();
  var tmp_1 = new Float32Array(tmp_0);
  while (tmp < tmp_0) {
    var tmp_2 = tmp;
    tmp_1[tmp_2] = BuildUpModel_getInstance().s9(tmp_2);
    tmp = tmp + 1 | 0;
  }
  return tmp_1;
};
protoOf(WebPartyEngine).k14 = function () {
  var tmp = 0;
  var tmp_0 = BuildUpModel_getInstance().m();
  var tmp_1 = new Float32Array(tmp_0);
  while (tmp < tmp_0) {
    var tmp_2 = tmp;
    tmp_1[tmp_2] = BuildUpModel_getInstance().t9(tmp_2);
    tmp = tmp + 1 | 0;
  }
  return tmp_1;
};
protoOf(WebPartyEngine).l14 = function () {
  // Inline function 'kotlin.collections.toTypedArray' call
  var this_0 = BuildUpModel_getInstance().k9_1;
  return copyToArray(this_0);
};
protoOf(WebPartyEngine).m14 = function () {
  return this.zx_1.df_1.ke_1;
};
protoOf(WebPartyEngine).n14 = function () {
  return this.zx_1.df_1.fe_1;
};
protoOf(WebPartyEngine).o14 = function () {
  return this.zx_1.df_1.he_1;
};
protoOf(WebPartyEngine).p14 = function () {
  return this.ky_1.ta_1;
};
protoOf(WebPartyEngine).q14 = function () {
  return this.ky_1.ua_1;
};
protoOf(WebPartyEngine).r14 = function () {
  return this.ky_1.va_1;
};
protoOf(WebPartyEngine).s14 = function () {
  return this.ky_1.wa_1;
};
protoOf(WebPartyEngine).t14 = function () {
  return this.ky_1.xa_1;
};
protoOf(WebPartyEngine).u14 = function () {
  return this.ky_1.ya_1;
};
protoOf(WebPartyEngine).v14 = function () {
  return this.ky_1.ab_1;
};
protoOf(WebPartyEngine).w14 = function () {
  return this.ky_1.bb_1;
};
protoOf(WebPartyEngine).x14 = function () {
  return this.ky_1.cb_1;
};
protoOf(WebPartyEngine).y14 = function () {
  return this.ky_1.eb_1;
};
protoOf(WebPartyEngine).z14 = function () {
  return this.ky_1.fb_1;
};
protoOf(WebPartyEngine).a15 = function () {
  return this.ky_1.gb_1;
};
protoOf(WebPartyEngine).b15 = function () {
  return this.ky_1.ib_1;
};
protoOf(WebPartyEngine).c15 = function () {
  return this.ky_1.ub_1;
};
protoOf(WebPartyEngine).d15 = function () {
  return this.ky_1.vb_1;
};
protoOf(WebPartyEngine).e15 = function () {
  return this.ky_1.db_1;
};
protoOf(WebPartyEngine).f15 = function () {
  return this.ly_1;
};
protoOf(WebPartyEngine).g15 = function () {
  return this.coverScale;
};
protoOf(WebPartyEngine).h15 = function () {
  return this.gz_1.un();
};
protoOf(WebPartyEngine).vn = function () {
  return this.gz_1.vn();
};
protoOf(WebPartyEngine).i15 = function () {
  return this.gz_1.wn();
};
protoOf(WebPartyEngine).j15 = function () {
  return 194;
};
protoOf(WebPartyEngine).k15 = function () {
  return this.gz_1.vm_1;
};
protoOf(WebPartyEngine).l15 = function () {
  return this.gz_1.tm_1.d1_1;
};
protoOf(WebPartyEngine).m15 = function () {
  return 144;
};
protoOf(WebPartyEngine).n15 = function () {
  return this.gz_1.sn();
};
protoOf(WebPartyEngine).o15 = function () {
  return this.gz_1.um_1;
};
protoOf(WebPartyEngine).p15 = function () {
  return this.gz_1.tn();
};
protoOf(WebPartyEngine).resetKoko = function (quick) {
  this.gz_1 = quick ? new KokoShow(new Long(2000, 0)) : new KokoShow();
};
protoOf(WebPartyEngine).updateKoko = function (nowMs, playing) {
  var now = numberToLong(nowMs);
  return this.gz_1.xn(new KokoInput(now, playing, this.genre === 'HARDSTYLE', this.zx_1.ze_1, this.zx_1.si(), this.ay_1.ms_1, compare(subtract(now, this.jy_1), new Long(300, 0)) < 0 ? this.iy_1.ua_1 : 0.0, this.kick, this.heavy, this.bpm));
};
protoOf(WebPartyEngine).q15 = function () {
  return this.ny_1.po_1;
};
protoOf(WebPartyEngine).r15 = function () {
  return this.ny_1.to_1;
};
protoOf(WebPartyEngine).s15 = function () {
  return this.ny_1.uo_1;
};
protoOf(WebPartyEngine).setOrbSize = function (side, cornerRadius) {
  this.py_1 = side;
  this.qy_1 = cornerRadius;
};
protoOf(WebPartyEngine).orbPoints = function (layer) {
  return this.ny_1.jq(layer);
};
protoOf(WebPartyEngine).orbCurves = function (layer) {
  return this.ny_1.kq(layer);
};
protoOf(WebPartyEngine).orbAlpha = function (layer) {
  return this.ny_1.lq(layer);
};
protoOf(WebPartyEngine).t15 = function () {
  return this.ny_1.wo_1;
};
protoOf(WebPartyEngine).pushPcm = function (samples, rateHz, nowMs) {
  var now = numberToLong(nowMs);
  var fft = this.wx_1.rr(samples, rateHz);
  this.iy_1 = this.xx_1.ul(fft, rateHz, now);
  this.jy_1 = now;
  return fft;
};
protoOf(WebPartyEngine).newTrack = function (nowMs) {
  this.resetKoko(false);
  var now = numberToLong(nowMs);
  this.xx_1.na();
  this.ny_1.hq();
  this.ry_1 = 0.0;
  this.iy_1 = new HardstyleFrame();
  this.yx_1.vd(now);
  this.zx_1.vd(now);
  this.ay_1.vd(now);
  this.by_1.vd(now);
  this.cy_1.wj();
  this.dy_1.wj();
  this.wy_1 = 0.0;
  this.ey_1.na();
  this.fy_1.na();
  this.dip = 0.0;
  this.dropHit = 0.0;
  this.ez_1 = 0.0;
  this.xy_1 = SongPart_INTRO_getInstance();
  this.dropLook = 0;
  this.yy_1 = new Long(0, 0);
  this.zy_1 = false;
};
protoOf(WebPartyEngine).songMapKeys = function (title, artist, durationMs) {
  // Inline function 'kotlin.collections.toTypedArray' call
  var this_0 = SongKey_getInstance().cs(title, artist, fromInt(durationMs));
  return copyToArray(this_0);
};
protoOf(WebPartyEngine).setSongMap = function (encoded) {
  var tmp;
  if (encoded == null) {
    tmp = null;
  } else {
    // Inline function 'kotlin.let' call
    tmp = Companion_getInstance_13().nu(encoded);
  }
  this.zx_1.wi(tmp);
};
protoOf(WebPartyEngine).resetMapOffset = function () {
  return this.zx_1.xi();
};
protoOf(WebPartyEngine).u15 = function () {
  return this.zx_1.jg_1;
};
protoOf(WebPartyEngine).v15 = function () {
  var tmp0_safe_receiver = this.zx_1.ui();
  var tmp1_safe_receiver = tmp0_safe_receiver == null ? null : tmp0_safe_receiver.hi_1;
  var tmp2_elvis_lhs = tmp1_safe_receiver == null ? null : toNumber(tmp1_safe_receiver);
  return tmp2_elvis_lhs == null ? -1.0 : tmp2_elvis_lhs;
};
protoOf(WebPartyEngine).autoSongMap = function (old, durationMs) {
  if (!(this.genre === 'HARDSTYLE') && !(this.genre === 'EDM'))
    return null;
  var tmp0_safe_receiver = SongMapper_getInstance().qw(this.cy_1, fromInt(durationMs));
  var tmp;
  if (tmp0_safe_receiver == null) {
    tmp = null;
  } else {
    // Inline function 'kotlin.let' call
    var tmp_0 = SongMapper_getInstance();
    var tmp_1;
    if (old == null) {
      tmp_1 = null;
    } else {
      // Inline function 'kotlin.let' call
      tmp_1 = Companion_getInstance_13().nu(old);
    }
    tmp = tmp_0.sw(tmp_1, tmp0_safe_receiver).wu();
  }
  return tmp;
};
protoOf(WebPartyEngine).markedSongMap = function (old, at, parts, untilMs, durationMs, complete, approved) {
  // Inline function 'kotlin.collections.mapNotNull' call
  var tmp0 = get_indices_1(at);
  // Inline function 'kotlin.collections.mapNotNullTo' call
  var destination = ArrayList_init_$Create$();
  // Inline function 'kotlin.collections.forEach' call
  var inductionVariable = tmp0.i8_1;
  var last = tmp0.j8_1;
  if (inductionVariable <= last)
    do {
      var element = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var tmp0_0 = element;
      var tmp$ret$4;
      $l$block_0: {
        var tmp0_elvis_lhs = getOrNull(parts, tmp0_0);
        var name = tmp0_elvis_lhs == null ? '' : tmp0_elvis_lhs;
        var tmp0_1 = get_entries_0();
        var tmp$ret$5;
        $l$block: {
          // Inline function 'kotlin.collections.firstOrNull' call
          var _iterator__ex2g4s = tmp0_1.j();
          while (_iterator__ex2g4s.k()) {
            var element_0 = _iterator__ex2g4s.l();
            if (element_0.d1_1 === removeSuffix(name, '!')) {
              tmp$ret$5 = element_0;
              break $l$block;
            }
          }
          tmp$ret$5 = null;
        }
        var tmp1_elvis_lhs = tmp$ret$5;
        var tmp;
        if (tmp1_elvis_lhs == null) {
          tmp$ret$4 = null;
          break $l$block_0;
        } else {
          tmp = tmp1_elvis_lhs;
        }
        var part = tmp;
        var end = (tmp0_0 + 1 | 0) < at.length ? numberToLong(at[tmp0_0 + 1 | 0]) : numberToLong(untilMs);
        var fake = endsWith(name, '!') || (part.equals(SongPart_DROP_getInstance()) && getOrNull(parts, tmp0_0 + 1 | 0) === 'BUILDUP' && compare(subtract(end, numberToLong(at[tmp0_0])), new Long(10000, 0)) < 0);
        tmp$ret$4 = new MapPart(numberToLong(at[tmp0_0]), end, part, fake, 1.0, approved ? MapSource_REVIEW_getInstance() : MapSource_TAP_getInstance());
      }
      var tmp0_safe_receiver = tmp$ret$4;
      if (tmp0_safe_receiver == null)
        null;
      else {
        // Inline function 'kotlin.let' call
        destination.i(tmp0_safe_receiver);
      }
    }
     while (!(element === last));
  var list = destination;
  // Inline function 'kotlin.takeIf' call
  var this_0 = new SongMap(fromInt(durationMs), complete, list);
  var tmp_0;
  // Inline function 'kotlin.collections.isNotEmpty' call
  if (!this_0.oi_1.o()) {
    tmp_0 = this_0;
  } else {
    tmp_0 = null;
  }
  var tmp0_elvis_lhs_0 = tmp_0;
  var tmp_1;
  if (tmp0_elvis_lhs_0 == null) {
    return null;
  } else {
    tmp_1 = tmp0_elvis_lhs_0;
  }
  var mine = tmp_1;
  var tmp_2;
  if (old == null) {
    tmp_2 = null;
  } else {
    // Inline function 'kotlin.let' call
    tmp_2 = Companion_getInstance_13().nu(old);
  }
  var tmp2_elvis_lhs = tmp_2;
  var tmp_3;
  if (tmp2_elvis_lhs == null) {
    return mine.wu();
  } else {
    tmp_3 = tmp2_elvis_lhs;
  }
  var before = tmp_3;
  return (new SongMap(fromInt(durationMs), complete || before.ni_1, before.tu(mine).oi_1)).wu();
};
protoOf(WebPartyEngine).songMapTimes = function (encoded) {
  var tmp0_safe_receiver = Companion_getInstance_13().nu(encoded);
  var tmp1_safe_receiver = tmp0_safe_receiver == null ? null : tmp0_safe_receiver.oi_1;
  var tmp;
  if (tmp1_safe_receiver == null) {
    tmp = null;
  } else {
    // Inline function 'kotlin.collections.flatMap' call
    // Inline function 'kotlin.collections.flatMapTo' call
    var destination = ArrayList_init_$Create$();
    var _iterator__ex2g4s = tmp1_safe_receiver.j();
    while (_iterator__ex2g4s.k()) {
      var element = _iterator__ex2g4s.l();
      var list = listOf_0([toNumber(element.bu_1), toNumber(element.cu_1)]);
      addAll(destination, list);
    }
    tmp = destination;
  }
  var tmp2_safe_receiver = tmp;
  var tmp3_elvis_lhs = tmp2_safe_receiver == null ? null : toDoubleArray(tmp2_safe_receiver);
  return tmp3_elvis_lhs == null ? new Float64Array(0) : tmp3_elvis_lhs;
};
protoOf(WebPartyEngine).songMapNames = function (encoded) {
  var tmp0_safe_receiver = Companion_getInstance_13().nu(encoded);
  var tmp1_safe_receiver = tmp0_safe_receiver == null ? null : tmp0_safe_receiver.oi_1;
  var tmp;
  if (tmp1_safe_receiver == null) {
    tmp = null;
  } else {
    // Inline function 'kotlin.collections.map' call
    // Inline function 'kotlin.collections.mapTo' call
    var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(tmp1_safe_receiver, 10));
    var _iterator__ex2g4s = tmp1_safe_receiver.j();
    while (_iterator__ex2g4s.k()) {
      var item = _iterator__ex2g4s.l();
      var tmp$ret$2 = item.du_1.d1_1 + (item.eu_1 ? '!' : '');
      destination.i(tmp$ret$2);
    }
    tmp = destination;
  }
  var tmp2_safe_receiver = tmp;
  var tmp_0;
  if (tmp2_safe_receiver == null) {
    tmp_0 = null;
  } else {
    // Inline function 'kotlin.collections.toTypedArray' call
    tmp_0 = copyToArray(tmp2_safe_receiver);
  }
  var tmp3_elvis_lhs = tmp_0;
  var tmp_1;
  if (tmp3_elvis_lhs == null) {
    // Inline function 'kotlin.emptyArray' call
    tmp_1 = [];
  } else {
    tmp_1 = tmp3_elvis_lhs;
  }
  return tmp_1;
};
protoOf(WebPartyEngine).songMapComplete = function (encoded) {
  var tmp0_safe_receiver = Companion_getInstance_13().nu(encoded);
  var tmp;
  if (tmp0_safe_receiver == null) {
    tmp = null;
  } else {
    // Inline function 'kotlin.let' call
    tmp = (tmp0_safe_receiver.ni_1 && !tmp0_safe_receiver.uu());
  }
  return tmp === true;
};
protoOf(WebPartyEngine).songMapHasAuto = function (encoded) {
  var tmp0_safe_receiver = Companion_getInstance_13().nu(encoded);
  return (tmp0_safe_receiver == null ? null : tmp0_safe_receiver.uu()) === true;
};
protoOf(WebPartyEngine).songMapWithoutAuto = function (encoded) {
  var tmp0_safe_receiver = Companion_getInstance_13().nu(encoded);
  var tmp1_safe_receiver = tmp0_safe_receiver == null ? null : tmp0_safe_receiver.vu();
  return tmp1_safe_receiver == null ? null : tmp1_safe_receiver.wu();
};
protoOf(WebPartyEngine).setMetadata = function (appleGenre, appleExact, deezerGenres, nowMs) {
  this.yx_1.wd(appleGenre, appleExact, toList_0(deezerGenres), null, numberToLong(nowMs));
  this.genre = this.yx_1.mc_1.d1_1;
};
protoOf(WebPartyEngine).setStrength = function (value) {
  var tmp = this;
  tmp.ty_1 = value == null ? null : coerceIn_0(value, 0.0, 1.0);
};
protoOf(WebPartyEngine).tick = function (nowMs, dtS, playing, positionMs, durationMs, volume) {
  var now = numberToLong(nowMs);
  var dt = coerceIn_0(dtS, 0.0, 0.05);
  var fresh = compare(subtract(now, this.jy_1), new Long(300, 0)) < 0;
  this.hearing = fresh;
  var rawTarget = playing && fresh ? this.iy_1 : new HardstyleFrame();
  var pos = numberToLong(positionMs);
  var dur = durationMs > 0 ? numberToLong(durationMs) : new Long(-1, -1);
  var tmp0_elvis_lhs = maxOrNull_0(rawTarget.za_1);
  var activity = maxOf(rawTarget.ta_1, new Float32Array([rawTarget.ua_1, rawTarget.va_1, rawTarget.ab_1, tmp0_elvis_lhs == null ? 0.0 : tmp0_elvis_lhs]));
  if (playing && activity > 0.025)
    this.visualTime = this.visualTime + dt * (0.35 + activity);
  this.audioIntensity = playing && activity > 0.025 ? coerceIn_0(activity, 0.0, 1.0) : 0.0;
  // Inline function 'kotlin.math.exp' call
  var x = -dt / (playing ? 0.025 : 0.12);
  var mix = 1.0 - Math.exp(x);
  var g = playing && fresh ? this.yx_1.xd(rawTarget, now) : this.yx_1.mc_1;
  this.genre = g.d1_1;
  this.genreAnnouncedAt = toNumber(this.yx_1.pc_1);
  var tmp = this;
  // Inline function 'kotlin.math.round' call
  var x_0 = this.yx_1.rd_1 * 100.0;
  tmp.rockness = round(x_0) / 100.0;
  this.vibeAuto = this.ty_1 == null;
  var vibeGoal = this.yx_1.ud() ? 1.0 : vibeTarget(g);
  var tmp_0 = this.vibe;
  var tmp_1 = vibeGoal - this.vibe;
  // Inline function 'kotlin.math.exp' call
  var x_1 = -dt / 0.6;
  var glided = tmp_0 + tmp_1 * (1.0 - Math.exp(x_1));
  var tmp_2 = this;
  var tmp_3;
  // Inline function 'kotlin.math.abs' call
  var x_2 = vibeGoal - glided;
  if (Math.abs(x_2) < 0.002) {
    tmp_3 = vibeGoal;
  } else {
    tmp_3 = glided;
  }
  tmp_2.vibe = tmp_3;
  var v = this.vibe;
  var r = this.rockness;
  var hardW = hardWeight(v);
  if (!playing || !fresh) {
    this.ey_1.na();
    this.fy_1.na();
  }
  var clockOn = v >= 0.4;
  var clockPulse = playing && fresh ? this.ey_1.yb(rawTarget, now, 70.0) : null;
  var clockKick = clockOn ? clockPulse : null;
  var halfPulse = playing && fresh ? this.fy_1.sa(rawTarget, now, 70.0, true, 350.0) : null;
  var look = GenreRules_instance.mx(g, this.uy_1, rawTarget, halfPulse, clockPulse, now);
  var strengthMul = GenreRules_instance.vx(_get_strength__jhduay(this));
  var clocked = !(clockKick == null) ? rawTarget.lc(VOID, clockKick) : rawTarget;
  var visualInput = this.zx_1.ze_1.equals(SongPart_BUILDUP_getInstance()) ? clocked.lc(VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, clocked.eb_1 * 0.3) : clocked;
  var shapedFull = vibeShape(forEffects(visualInput), v, r);
  var phaseIntensity = playing && fresh ? this.zx_1.zi(rawTarget, now, pos, dur) : 1.0;
  if (playing && fresh) {
    this.ay_1.zi(rawTarget, now, pos, dur);
    this.by_1.zi(rawTarget, now, pos, dur);
    if (compare(pos, new Long(0, 0)) >= 0) {
      this.cy_1.wv(rawTarget, this.ay_1, this.by_1.ze_1, subtract(pos, this.zx_1.vi()));
    }
  }
  this.partName = this.zx_1.ze_1.d1_1;
  this.partLabel = this.zx_1.bf_1;
  this.partLabelAt = toNumber(this.zx_1.cf_1);
  if (playing && fresh && hardW > 0.0)
    this.vy_1 = this.dy_1.xd(rawTarget, now);
  var tmp_4 = this;
  var tmp_5;
  switch (g.e1_1) {
    case 0:
      tmp_5 = this.rockness >= 0.5 ? 'ROCK' : 'HARDSTYLE \xB7 ' + this.vy_1.cj_1;
      break;
    case 3:
      var tmp2_safe_receiver = this.uy_1;
      var tmp_6;
      if (tmp2_safe_receiver == null) {
        tmp_6 = null;
      } else {
        // Inline function 'kotlin.let' call
        tmp_6 = 'EDM \xB7 ' + tmp2_safe_receiver.px_1;
      }

      var tmp3_elvis_lhs = tmp_6;
      tmp_5 = tmp3_elvis_lhs == null ? 'EDM' : tmp3_elvis_lhs;
      break;
    default:
      tmp_5 = g.ec_1;
      break;
  }
  tmp_4.genreLabel = tmp_5;
  var sw = structureWeight(v) * (1.0 - hardW * r);
  var heldOnPurpose = this.zx_1.ze_1.equals(SongPart_DROP_getInstance()) || this.zx_1.ze_1.equals(SongPart_BUILDUP_getInstance()) || this.zx_1.ze_1.equals(SongPart_BREAKDOWN_getInstance()) || this.zx_1.ze_1.equals(SongPart_ANTI_CLIMAX_getInstance());
  if (!playing || heldOnPurpose || rawTarget.wa_1 < 0.3)
    this.wy_1 = 0.0;
  else if (rawTarget.wa_1 > 0.55)
    this.wy_1 = this.wy_1 + dt;
  var missedDrop = coerceIn_0((this.wy_1 - 20.0) / 10.0, 0.0, 1.0);
  var remainingMs = compare(dur, new Long(0, 0)) > 0 ? subtract(dur, pos) : new Long(-1, -1);
  var outroFade = (compare(new Long(0, 0), remainingMs) <= 0 ? compare(remainingMs, new Long(20000, 0)) < 0 : false) ? 0.3 + (1.0 - 0.3) * (toNumber(remainingMs) / toNumber(new Long(20000, 0))) : 1.0;
  var tmp0 = 1.0 + (phaseIntensity - 1.0) * sw;
  // Inline function 'kotlin.math.max' call
  var b = 0.9 * missedDrop;
  var pi = Math.max(tmp0, b) * outroFade;
  var inDrop = sw > 0.0 && this.zx_1.ze_1.equals(SongPart_DROP_getInstance());
  var effectsOn = sw <= 0.5 || this.zx_1.si() || missedDrop >= 1.0;
  var hsW = hardW * (1.0 - r);
  var sub = this.vy_1;
  this.phaseLevel = coerceAtMost_0(pi, 1.0);
  var live = !playing ? 0.0 : coerceIn_0(sw * coerceAtMost_0(pi, 1.0) + (1.0 - sw) * coerceIn_0(rawTarget.wa_1, 0.0, 1.0), 0.0, 1.0);
  var liveGoal = coerceIn_0(_get_strength__jhduay(this) * (0.35 + 0.65 * live), 0.0, 1.0);
  var tmp_7 = this;
  var tmp_8 = this.vibeLive;
  var tmp_9 = liveGoal - this.vibeLive;
  // Inline function 'kotlin.math.exp' call
  var x_3 = -dt / 0.35;
  // Inline function 'kotlin.math.round' call
  var x_4 = (tmp_8 + tmp_9 * (1.0 - Math.exp(x_3))) * 200.0;
  tmp_7.vibeLive = round(x_4) / 200.0;
  var screechShake = hsW * (this.zx_1.ze_1.equals(SongPart_DROP_getInstance()) && effectsOn ? sub.hj_1 * (this.zx_1.af_1.equals(DropKind_LAST_getInstance()) ? 1.3 : 1.0) : this.zx_1.ze_1.equals(SongPart_DROP_getInstance()) ? 0.5 * sub.hj_1 : 0.0);
  var tmp_10;
  if (sw <= 0.0) {
    tmp_10 = shapedFull;
  } else if (inDrop) {
    var tmp0_0 = shapedFull.bb_1 * pi;
    // Inline function 'kotlin.math.max' call
    var b_0 = effectsOn ? 0.35 * sw * coerceAtMost_0(pi, 1.0) : 0.0;
    var tmp$ret$9 = Math.max(tmp0_0, b_0);
    tmp_10 = shapedFull.lc(VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, coerceAtMost_0(tmp$ret$9, 1.0), effectsOn ? shapedFull.cb_1 : 0.0);
  } else {
    var tmp4_heavy = coerceAtMost_0(shapedFull.bb_1 * pi, 1.0);
    var tmp5_kick = shapedFull.ua_1 * (0.6 + 0.4 * coerceAtMost_0(pi, 1.0));
    var tmp6_grit = missedDrop >= 1.0 ? shapedFull.cb_1 : shapedFull.cb_1 * (1.0 - sw);
    tmp_10 = shapedFull.lc(VOID, tmp5_kick, VOID, VOID, VOID, VOID, VOID, VOID, tmp4_heavy, tmp6_grit);
  }
  var shaped = tmp_10;
  var showW = structureWeight(v) * (1.0 - 0.7 * r * hardW);
  var hud = this.zx_1.df_1;
  var part = this.zx_1.ze_1;
  var buildRise = part.equals(SongPart_BUILDUP_getInstance()) ? coerceIn_0(hud.ke_1, 0.0, 1.0) * showW : 0.0;
  var hadDip = this.dip > 0.3 || compare(this.yy_1, new Long(0, 0)) > 0 || this.zy_1;
  if (!part.equals(SongPart_BUILDUP_getInstance())) {
    this.yy_1 = new Long(0, 0);
    this.zy_1 = false;
  }
  var tmp_11;
  if (part.equals(SongPart_BUILDUP_getInstance()) && hud.he_1 && !this.zy_1) {
    var tmp0_1 = this.zx_1.ti() >= 1 && hud.fe_1 === 8 ? 1.0 : 0.0;
    // Inline function 'kotlin.comparisons.maxOf' call
    var b_1 = coerceIn_0((hud.ke_1 - 0.75) / (1.0 - 0.75), 0.0, 1.0);
    tmp_11 = showW * Math.max(tmp0_1, b_1);
  } else {
    tmp_11 = 0.0;
  }
  var dipWanted = tmp_11;
  if (dipWanted > 0.3 && equalsLong(this.yy_1, new Long(0, 0)))
    this.yy_1 = now;
  if (compare(this.yy_1, new Long(0, 0)) > 0 && compare(subtract(now, this.yy_1), new Long(2500, 0)) > 0)
    this.zy_1 = true;
  var dipGoal = this.zy_1 ? 0.0 : dipWanted;
  var tmp_12;
  if (part.equals(SongPart_DROP_getInstance())) {
    tmp_12 = 0.0;
  } else {
    var tmp_13 = this.dip;
    var tmp_14 = dipGoal - this.dip;
    // Inline function 'kotlin.math.exp' call
    var x_5 = -dt / (dipGoal > this.dip ? 0.3 : 0.5);
    tmp_12 = tmp_13 + tmp_14 * (1.0 - Math.exp(x_5));
  }
  var dipNext = tmp_12;
  var tmp_15 = this;
  // Inline function 'kotlin.math.round' call
  var x_6 = dipNext * 100.0;
  tmp_15.dip = round(x_6) / 100.0;
  if (part.equals(SongPart_DROP_getInstance()) && !this.xy_1.equals(SongPart_DROP_getInstance()) && showW > 0.3 && this.dz_1.gr() > 0.0 && this.gy_1.ac(now))
    this.ez_1 = hadDip ? 1.0 : 0.5;
  else if (this.ez_1 > 0.0) {
    var tmp_16 = this;
    var tmp_17 = this.ez_1;
    // Inline function 'kotlin.math.exp' call
    var x_7 = -dt / 0.2;
    // Inline function 'kotlin.let' call
    var it = tmp_17 * Math.exp(x_7);
    tmp_16.ez_1 = it < 0.01 ? 0.0 : it;
  }
  this.dropHit = this.ez_1 * this.dz_1.gr();
  this.xy_1 = part;
  var inShowDrop = part.equals(SongPart_DROP_getInstance()) && showW > 0.0;
  this.dropLook = inShowDrop ? (hud.ge_1 + this.zx_1.ti() | 0) % 3 | 0 : 0;
  var tmp_18;
  if (!inShowDrop) {
    tmp_18 = 1.0;
  } else {
    tmp_18 = this.dropLook === 1 ? 1.2 : 0.95;
  }
  var lookSpike = tmp_18;
  var tmp_19;
  if (!inShowDrop) {
    tmp_19 = 1.0;
  } else {
    switch (this.dropLook) {
      case 0:
        tmp_19 = 1.15;
        break;
      case 1:
        tmp_19 = 0.75;
        break;
      default:
        tmp_19 = 0.9;
        break;
    }
  }
  var lookShake = tmp_19;
  var lookParticles = inShowDrop && this.dropLook === 1 ? 1.1 : 1.0;
  this.flashesPerSecond = this.gy_1.bc(now);
  var tune = 1.0;
  var p = vibeProfile(v, r);
  this.spike = p.fc_1 * (0.75 + 0.25 * pi) * tick$subMul(hsW, sub.fj_1) * lookSpike * tune * look.bx_1 * strengthMul;
  this.particles = p.gc_1 * (0.6 + 0.4 * pi) * tick$subMul(hsW, sub.gj_1) * (1.0 + 0.25 * buildRise) * lookParticles * tune * look.cx_1 * strengthMul;
  this.shakeAmount = p.hc_1 * pi * tick$subMul(hsW, sub.dj_1) * lookShake * tune * look.dx_1 * strengthMul;
  this.strobeAmount = p.ic_1 * (effectsOn && pi >= 0.9 ? 1.0 : 0.0) * tick$subMul(hsW, sub.ej_1) * look.ex_1 * (_get_strength__jhduay(this) < 0.25 ? 0.0 : 1.0);
  this.density = p.jc_1 * (1.0 + 0.2 * buildRise);
  this.dropOn = (playing && effectsOn && pi >= 0.9);
  this.particleDrift = this.dropOn ? 1.0 : 0.7;
  var tmp_20 = this;
  // Inline function 'kotlin.let' call
  var it_0 = p.kc_1;
  tmp_20.softness = it_0 <= 1.2 ? coerceAtMost_0(it_0, 1.15) : it_0;
  var popLift = g.equals(Genre_POP_getInstance()) || g.equals(Genre_REGGAE_getInstance()) || g.equals(Genre_REGGAETON_getInstance()) ? this.yx_1.vc_1 : 0.0;
  if (popLift > 0.0) {
    this.spike = this.spike * (1.0 + 0.35 * popLift);
    this.particles = this.particles * (1.0 + 0.4 * popLift);
  }
  var tmp_21;
  if (popLift > 0.0) {
    var tmp9_kick = coerceAtMost_0(shaped.ua_1 * (1.0 + 0.6 * popLift), 1.0);
    var tmp10_bass = coerceAtMost_0(shaped.ta_1 * (1.0 + 0.15 * popLift), 1.0);
    tmp_21 = shaped.lc(tmp10_bass, tmp9_kick);
  } else {
    tmp_21 = shaped;
  }
  var shapedPop = tmp_21;
  var tmp_22;
  if (buildRise > 0.0) {
    var tmp0_2 = shapedPop.ua_1;
    // Inline function 'kotlin.math.max' call
    var b_2 = rawTarget.eb_1 * 0.45 * buildRise;
    var tmp$ret$18 = Math.max(tmp0_2, b_2);
    tmp_22 = shapedPop.lc(VOID, tmp$ret$18);
  } else {
    tmp_22 = shapedPop;
  }
  var untuned = tmp_22;
  var tmp11_safe_receiver = look.ax_1;
  var tmp_23;
  if (tmp11_safe_receiver == null) {
    tmp_23 = null;
  } else {
    // Inline function 'kotlin.let' call
    tmp_23 = untuned.lc(VOID, coerceIn_0(tmp11_safe_receiver, 0.0, 1.0));
  }
  var tmp12_elvis_lhs = tmp_23;
  var target = tmp12_elvis_lhs == null ? untuned : tmp12_elvis_lhs;
  var liveSpectrum = playing && fresh;
  var inductionVariable = 0;
  if (inductionVariable < 48)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var goal = liveSpectrum ? target.za_1.n(i) : 0.0;
      var current = this.ly_1[i];
      var tau = goal > current ? 0.022 : 0.13;
      var tmp_24 = goal - current;
      // Inline function 'kotlin.math.exp' call
      var x_8 = -dt / tau;
      var value = current + tmp_24 * (1.0 - Math.exp(x_8));
      if (value < 1.0E-4)
        value = 0.0;
      this.ly_1[i] = value;
    }
     while (inductionVariable < 48);
  this.ky_1 = new HardstyleFrame(tick$blend(mix, this.ky_1.ta_1, target.ta_1), clockOn ? target.ua_1 : tick$blend(mix, this.ky_1.ua_1, target.ua_1), tick$blend(mix, this.ky_1.va_1, target.va_1), tick$blend(mix, this.ky_1.wa_1, target.wa_1), clockOn ? target.xa_1 : tick$blend(mix, this.ky_1.xa_1, target.xa_1), tick$blend(mix, this.ky_1.ya_1, target.ya_1), toList(this.ly_1), tick$blend(mix, this.ky_1.ab_1, playing && fresh ? target.ab_1 : 0.0), tick$blend(mix, this.ky_1.bb_1, target.bb_1), tick$blend(mix, this.ky_1.cb_1, target.cb_1), target.db_1, target.eb_1, target.fb_1, target.gb_1, target.hb_1, tick$blend(mix, this.ky_1.ib_1, target.ib_1), target.jb_1, target.kb_1, target.lb_1, target.mb_1, target.nb_1, VOID, VOID, VOID, VOID, VOID, VOID, tick$blend(mix, this.ky_1.ub_1, target.ub_1), target.vb_1);
  var f = this.ky_1;
  var ramp = loudRamp(volume);
  var punch = this.dropOn ? this.shakeAmount * f.ua_1 * volumeGain(volume) * f.bb_1 * (5.0 + loudness(volume) * 2.0) * (1.0 + ramp * 0.8) : 0.0;
  var tremble = this.dropOn ? screechShake * f.ib_1 * 3.5 * volumeGain(volume) * f.ua_1 : 0.0;
  if (f.ua_1 < 0.3)
    this.sy_1 = 1.0;
  if (f.ua_1 > 0.55 && this.sy_1 === 1.0) {
    this.sy_1 = 0.0;
    this.my_1 = this.hy_1.a8() * 2 * 3.141592653589793;
  }
  var push = (punch + tremble) * this.dz_1.er();
  var big = push > 0.2;
  var tmp_25 = this;
  var tmp_26;
  if (big) {
    // Inline function 'kotlin.math.cos' call
    var x_9 = this.my_1;
    tmp_26 = Math.cos(x_9) * push;
  } else {
    tmp_26 = 0.0;
  }
  tmp_25.shakeX = tmp_26;
  var tmp_27 = this;
  var tmp_28;
  if (big) {
    // Inline function 'kotlin.math.sin' call
    var x_10 = this.my_1;
    tmp_28 = Math.sin(x_10) * push;
  } else {
    tmp_28 = 0.0;
  }
  tmp_27.shakeY = tmp_28;
  this.shakeRotation = big ? f.bb_1 * f.ua_1 * 0.4 * this.dz_1.er() * (this.my_1 > 3.141592653589793 ? -1.0 : 1.0) : 0.0;
  var split = f.bb_1 * f.ua_1 * this.shakeAmount;
  this.aberration = effectsOn && split > 0.25 ? coerceAtMost_0((split - 0.25) / 0.75, 1.0) * 5.0 : 0.0;
  this.bounceY = -look.hx_1 * 10.0 * strengthMul;
  this.warmth = look.ix_1;
  var lowBands = 0.0;
  var inductionVariable_0 = 0;
  if (inductionVariable_0 < 24)
    do {
      var i_0 = inductionVariable_0;
      inductionVariable_0 = inductionVariable_0 + 1 | 0;
      lowBands = lowBands + this.ly_1[i_0];
    }
     while (inductionVariable_0 < 24);
  lowBands = lowBands / 24;
  var tmp_29 = 1.2 * lowBands;
  // Inline function 'kotlin.math.pow' call
  var this_0 = lowBands;
  var tmp$ret$24 = Math.pow(this_0, 1.2);
  // Inline function 'kotlin.math.pow' call
  var this_1 = coerceIn_0(5.0 * (tmp_29 - tmp$ret$24), 0.0, 1.0);
  var knee = Math.pow(this_1, 0.8);
  var tmp_30 = this;
  var tmp_31 = this.breath;
  var tmp_32 = knee - this.breath;
  // Inline function 'kotlin.math.exp' call
  var x_11 = -dt / (knee > this.breath ? 0.08 : 0.35);
  tmp_30.breath = tmp_31 + tmp_32 * (1.0 - Math.exp(x_11));
  var tmp_33;
  if (sw > 0.5) {
    var tmp_34;
    switch (this.zx_1.ze_1.e1_1) {
      case 0:
      case 2:
      case 6:
      case 7:
        tmp_34 = -0.6;
        break;
      case 1:
      case 5:
        tmp_34 = 0.0;
        break;
      case 3:
        tmp_34 = 0.35;
        break;
      case 4:
        tmp_34 = 1.0;
        break;
      default:
        noWhenBranchMatchedException();
        break;
    }
    tmp_33 = tmp_34;
  } else {
    tmp_33 = coerceIn_0(-0.4 + this.ky_1.wa_1 * 1.2, -0.6, 0.8);
  }
  var gradeTarget = tmp_33;
  var tmp_35 = this;
  var tmp_36 = this.grade;
  var tmp_37 = (playing ? gradeTarget : 0.0) - this.grade;
  // Inline function 'kotlin.math.exp' call
  var x_12 = -dt / 1.5;
  tmp_35.grade = tmp_36 + tmp_37 * (1.0 - Math.exp(x_12));
  var tmp_38 = 0.3 + 0.7 * this.phaseLevel;
  var tmp0_3 = f.ua_1;
  var tmp2 = f.ta_1 * 0.55;
  // Inline function 'kotlin.comparisons.maxOf' call
  var c = f.ab_1 * 0.2;
  var tmp_39 = Math.max(tmp0_3, tmp2, c) + f.bb_1 * f.ua_1 * 0.4;
  var tmp14_elvis_lhs = maxOrNull(this.ly_1);
  var hitGoal = coerceAtMost_0(tmp_38 * (tmp_39 + (tmp14_elvis_lhs == null ? 0.0 : tmp14_elvis_lhs) * 0.25 * volumeGain(volume)), 1.6);
  var tmp_40 = this;
  // Inline function 'kotlin.let' call
  var it_1 = tick$eased(dt, this.partyHit, hitGoal, 0.07, 0.3);
  tmp_40.partyHit = it_1 < 0.001 ? 0.0 : it_1;
  var heavyRaw = f.bb_1 * f.ua_1 * (0.6 + 0.4 * loudness(volume));
  var showOn = structureWeight(v);
  this.subGlow = tick$eased(dt, this.subGlow, 0.12 * f.gb_1 * f.ta_1 * showOn, 0.07, 0.3);
  this.fz_1 = tick$eased(dt, this.fz_1, coerceIn_0(f.eb_1, 0.0, 1.0) * showOn, 0.04, 0.25);
  var tmp_41 = this;
  // Inline function 'kotlin.let' call
  var it_2 = 0.3 * this.fz_1;
  tmp_41.edgeGlow = it_2 < 0.004 ? 0.0 : it_2;
  this.screechTint = coerceAtMost_0(f.ib_1 * 0.7 * showOn, 0.7);
  var tmp0_4 = f.ua_1 * f.bb_1;
  // Inline function 'kotlin.math.max' call
  var b_3 = f.fb_1 * hardWeight(v);
  var strobeSource = Math.max(tmp0_4, b_3);
  var strobeFrom = 0.85 - 0.15 * hardWeight(v);
  var strobeRaw = this.strobeAmount * strobeSource * coerceIn_0((volume - strobeFrom) / 0.15, 0.0, 1.0);
  if (this.dz_1.fr() > 0.0 && strobeRaw > 0.3 && compare(subtract(now, this.az_1), new Long(400, 0)) >= 0 && this.gy_1.ac(now)) {
    this.az_1 = now;
    this.cz_1 = this.cz_1 + 1 | 0;
  }
  this.strobe = compare(subtract(now, this.az_1), new Long(120, 0)) < 0 ? strobeRaw * this.dz_1.fr() : 0.0;
  this.strobeColor = this.cz_1;
  if (this.dz_1.gr() > 0.0 && heavyRaw > 0.3 && compare(subtract(now, this.bz_1), new Long(400, 0)) >= 0 && compare(subtract(now, this.az_1), new Long(120, 0)) >= 0 && this.gy_1.ac(now))
    this.bz_1 = now;
  this.heavyFlash = heavyRaw > 0.02 && compare(subtract(now, this.bz_1), new Long(120, 0)) < 0 ? heavyRaw * this.dz_1.gr() : 0.0;
  this.ry_1 = easeCoverKick(this.ry_1, f.ua_1, dtS);
  this.coverScale = coverPulseScale(this.breath, this.ry_1, f.bb_1, volume, this.phaseLevel);
  this.ny_1.ro_1 = this.dz_1.hr();
  this.ny_1.so_1 = this.dz_1.ir();
  this.ny_1.iq(dtS, playing, this.oy_1, this.xx_1.cl(this.oy_1), this.py_1, this.qy_1, this.coverScale, this.phaseLevel, this.spike, volume, f.bb_1, f.ua_1, clockKick);
};
function WebVocalStartAligner() {
  this.w15_1 = new VocalStartAligner();
}
protoOf(WebVocalStartAligner).reset = function () {
  return this.w15_1.na();
};
protoOf(WebVocalStartAligner).observe = function (positionMs, firstLineMs, vocal, vocalHit, screech) {
  return this.w15_1.zw(numberToLong(positionMs), numberToLong(firstLineMs), vocal, vocalHit, screech);
};
//region block: post-declaration
protoOf(InternalHashMap).m3 = containsAllEntries;
defineProp(protoOf(WebPartyEngine), 'hop', protoOf(WebPartyEngine).hz);
defineProp(protoOf(WebPartyEngine), 'particleBase', protoOf(WebPartyEngine).u10);
defineProp(protoOf(WebPartyEngine), 'particleMax', protoOf(WebPartyEngine).v10);
defineProp(protoOf(WebPartyEngine), 'rippleGapMs', protoOf(WebPartyEngine).dr);
defineProp(protoOf(WebPartyEngine), 'partyFxKeys', protoOf(WebPartyEngine).w10);
defineProp(protoOf(WebPartyEngine), 'backlightHitTravel', protoOf(WebPartyEngine).z10);
defineProp(protoOf(WebPartyEngine), 'backlightCycleS', protoOf(WebPartyEngine).a11);
defineProp(protoOf(WebPartyEngine), 'haloWidth', protoOf(WebPartyEngine).b11);
defineProp(protoOf(WebPartyEngine), 'haloHeight', protoOf(WebPartyEngine).c11);
defineProp(protoOf(WebPartyEngine), 'haloRest', protoOf(WebPartyEngine).d11);
defineProp(protoOf(WebPartyEngine), 'haloGain', protoOf(WebPartyEngine).e11);
defineProp(protoOf(WebPartyEngine), 'haloSwell', protoOf(WebPartyEngine).f11);
defineProp(protoOf(WebPartyEngine), 'haloOffset', protoOf(WebPartyEngine).g11);
defineProp(protoOf(WebPartyEngine), 'haloRoundS', protoOf(WebPartyEngine).h11);
defineProp(protoOf(WebPartyEngine), 'dustDriftS', protoOf(WebPartyEngine).i11);
defineProp(protoOf(WebPartyEngine), 'dustReach', protoOf(WebPartyEngine).j11);
defineProp(protoOf(WebPartyEngine), 'dustSmallDp', protoOf(WebPartyEngine).k11);
defineProp(protoOf(WebPartyEngine), 'dustBigDp', protoOf(WebPartyEngine).l11);
defineProp(protoOf(WebPartyEngine), 'dustBigEvery', protoOf(WebPartyEngine).m11);
defineProp(protoOf(WebPartyEngine), 'dustWhiteEvery', protoOf(WebPartyEngine).n11);
defineProp(protoOf(WebPartyEngine), 'dustBigAlpha', protoOf(WebPartyEngine).o11);
defineProp(protoOf(WebPartyEngine), 'dustRest', protoOf(WebPartyEngine).p11);
defineProp(protoOf(WebPartyEngine), 'dustCalmShare', protoOf(WebPartyEngine).q11);
defineProp(protoOf(WebPartyEngine), 'dustAttackS', protoOf(WebPartyEngine).r11);
defineProp(protoOf(WebPartyEngine), 'dustReleaseS', protoOf(WebPartyEngine).s11);
defineProp(protoOf(WebPartyEngine), 'dustSway', protoOf(WebPartyEngine).t11);
defineProp(protoOf(WebPartyEngine), 'waveLifeMs', protoOf(WebPartyEngine).u11);
defineProp(protoOf(WebPartyEngine), 'waveReach', protoOf(WebPartyEngine).v11);
defineProp(protoOf(WebPartyEngine), 'waveWidthFrom', protoOf(WebPartyEngine).br);
defineProp(protoOf(WebPartyEngine), 'waveWidthTo', protoOf(WebPartyEngine).cr);
defineProp(protoOf(WebPartyEngine), 'waveAlpha', protoOf(WebPartyEngine).ar);
defineProp(protoOf(WebPartyEngine), 'haloSquash', protoOf(WebPartyEngine).w11);
defineProp(protoOf(WebPartyEngine), 'haloGainCalm', protoOf(WebPartyEngine).x11);
defineProp(protoOf(WebPartyEngine), 'videoLightDim', protoOf(WebPartyEngine).y11);
defineProp(protoOf(WebPartyEngine), 'dustPaceEaseS', protoOf(WebPartyEngine).z11);
defineProp(protoOf(WebPartyEngine), 'dustStart', protoOf(WebPartyEngine).a12);
defineProp(protoOf(WebPartyEngine), 'dustPathCurve', protoOf(WebPartyEngine).b12);
defineProp(protoOf(WebPartyEngine), 'dustFadeIn', protoOf(WebPartyEngine).c12);
defineProp(protoOf(WebPartyEngine), 'dustFadeOutCurve', protoOf(WebPartyEngine).d12);
defineProp(protoOf(WebPartyEngine), 'dustShimmer', protoOf(WebPartyEngine).e12);
defineProp(protoOf(WebPartyEngine), 'dustWhiteMix', protoOf(WebPartyEngine).f12);
defineProp(protoOf(WebPartyEngine), 'dustTintMix', protoOf(WebPartyEngine).g12);
defineProp(protoOf(WebPartyEngine), 'dustTwinkleShare', protoOf(WebPartyEngine).h12);
defineProp(protoOf(WebPartyEngine), 'dustTwinkleMin', protoOf(WebPartyEngine).i12);
defineProp(protoOf(WebPartyEngine), 'dustTwinkleDecayS', protoOf(WebPartyEngine).j12);
defineProp(protoOf(WebPartyEngine), 'dustBandGain', protoOf(WebPartyEngine).k12);
defineProp(protoOf(WebPartyEngine), 'dustTwinkleGain', protoOf(WebPartyEngine).l12);
defineProp(protoOf(WebPartyEngine), 'waveCount', protoOf(WebPartyEngine).m12);
defineProp(protoOf(WebPartyEngine), 'waveBassFrom', protoOf(WebPartyEngine).n12);
defineProp(protoOf(WebPartyEngine), 'waveGritFrom', protoOf(WebPartyEngine).o12);
defineProp(protoOf(WebPartyEngine), 'waveRearmBass', protoOf(WebPartyEngine).p12);
defineProp(protoOf(WebPartyEngine), 'waveStart', protoOf(WebPartyEngine).q12);
defineProp(protoOf(WebPartyEngine), 'waveSlowdown', protoOf(WebPartyEngine).r12);
defineProp(protoOf(WebPartyEngine), 'waveFadeIn', protoOf(WebPartyEngine).s12);
defineProp(protoOf(WebPartyEngine), 'waveFadeOutCurve', protoOf(WebPartyEngine).t12);
defineProp(protoOf(WebPartyEngine), 'waveStrokes', protoOf(WebPartyEngine).u12);
defineProp(protoOf(WebPartyEngine), 'waveWhiteMix', protoOf(WebPartyEngine).v12);
defineProp(protoOf(WebPartyEngine), 'edgeGlowBlurDp', protoOf(WebPartyEngine).w12);
defineProp(protoOf(WebPartyEngine), 'edgeGlowSpreadDp', protoOf(WebPartyEngine).x12);
defineProp(protoOf(WebPartyEngine), 'edgeGlowAlpha', protoOf(WebPartyEngine).y12);
defineProp(protoOf(WebPartyEngine), 'auraColorRounds', protoOf(WebPartyEngine).z12);
defineProp(protoOf(WebPartyEngine), 'coreReachDp', protoOf(WebPartyEngine).a13);
defineProp(protoOf(WebPartyEngine), 'coreColor', protoOf(WebPartyEngine).b13);
defineProp(protoOf(WebPartyEngine), 'coreRest', protoOf(WebPartyEngine).c13);
defineProp(protoOf(WebPartyEngine), 'coreGain', protoOf(WebPartyEngine).d13);
defineProp(protoOf(WebPartyEngine), 'coreStrokes', protoOf(WebPartyEngine).e13);
defineProp(protoOf(WebPartyEngine), 'coreDensity', protoOf(WebPartyEngine).f13);
defineProp(protoOf(WebPartyEngine), 'bloomBlurDp', protoOf(WebPartyEngine).g13);
defineProp(protoOf(WebPartyEngine), 'bloomRoomDp', protoOf(WebPartyEngine).h13);
defineProp(protoOf(WebPartyEngine), 'bloomRoomBlurs', protoOf(WebPartyEngine).i13);
defineProp(protoOf(WebPartyEngine), 'bloomBackColor', protoOf(WebPartyEngine).j13);
defineProp(protoOf(WebPartyEngine), 'bloomBackAlpha', protoOf(WebPartyEngine).k13);
defineProp(protoOf(WebPartyEngine), 'bloomBackOpen', protoOf(WebPartyEngine).l13);
defineProp(protoOf(WebPartyEngine), 'bloomMainColor', protoOf(WebPartyEngine).m13);
defineProp(protoOf(WebPartyEngine), 'bloomMainAlpha', protoOf(WebPartyEngine).n13);
defineProp(protoOf(WebPartyEngine), 'bloomMainOpen', protoOf(WebPartyEngine).o13);
defineProp(protoOf(WebPartyEngine), 'bloomRimAlpha', protoOf(WebPartyEngine).p13);
defineProp(protoOf(WebPartyEngine), 'bloomRimDp', protoOf(WebPartyEngine).q13);
defineProp(protoOf(WebPartyEngine), 'orbExtent', protoOf(WebPartyEngine).r13);
defineProp(protoOf(WebPartyEngine), 'listenerPart', protoOf(WebPartyEngine).t13);
defineProp(protoOf(WebPartyEngine), 'listenerLevel', protoOf(WebPartyEngine).u13);
defineProp(protoOf(WebPartyEngine), 'pBuild', protoOf(WebPartyEngine).v13);
defineProp(protoOf(WebPartyEngine), 'pDrop', protoOf(WebPartyEngine).w13);
defineProp(protoOf(WebPartyEngine), 'pBuildModel', protoOf(WebPartyEngine).x13);
defineProp(protoOf(WebPartyEngine), 'pBuildModelRaw', protoOf(WebPartyEngine).y13);
defineProp(protoOf(WebPartyEngine), 'listenerDrops', protoOf(WebPartyEngine).z13);
defineProp(protoOf(WebPartyEngine), 'listenerSlots', protoOf(WebPartyEngine).a14);
defineProp(protoOf(WebPartyEngine), 'slotLengthMs', protoOf(WebPartyEngine).zt);
defineProp(protoOf(WebPartyEngine), 'jumpNeeded', protoOf(WebPartyEngine).b14);
defineProp(protoOf(WebPartyEngine), 'listenerFeatures', protoOf(WebPartyEngine).c14);
defineProp(protoOf(WebPartyEngine), 'listenerLevels', protoOf(WebPartyEngine).d14);
defineProp(protoOf(WebPartyEngine), 'featureNames', protoOf(WebPartyEngine).e14);
defineProp(protoOf(WebPartyEngine), 'modelInput', protoOf(WebPartyEngine).f14);
defineProp(protoOf(WebPartyEngine), 'modelContrib', protoOf(WebPartyEngine).g14);
defineProp(protoOf(WebPartyEngine), 'modelBias', protoOf(WebPartyEngine).h14);
defineProp(protoOf(WebPartyEngine), 'modelCoef', protoOf(WebPartyEngine).i14);
defineProp(protoOf(WebPartyEngine), 'modelMean', protoOf(WebPartyEngine).j14);
defineProp(protoOf(WebPartyEngine), 'modelScale', protoOf(WebPartyEngine).k14);
defineProp(protoOf(WebPartyEngine), 'modelFeatureNames', protoOf(WebPartyEngine).l14);
defineProp(protoOf(WebPartyEngine), 'hudBuild', protoOf(WebPartyEngine).m14);
defineProp(protoOf(WebPartyEngine), 'hudBar', protoOf(WebPartyEngine).n14);
defineProp(protoOf(WebPartyEngine), 'hudReady', protoOf(WebPartyEngine).o14);
defineProp(protoOf(WebPartyEngine), 'bass', protoOf(WebPartyEngine).p14);
defineProp(protoOf(WebPartyEngine), 'kick', protoOf(WebPartyEngine).q14);
defineProp(protoOf(WebPartyEngine), 'highs', protoOf(WebPartyEngine).r14);
defineProp(protoOf(WebPartyEngine), 'energy', protoOf(WebPartyEngine).s14);
defineProp(protoOf(WebPartyEngine), 'burst', protoOf(WebPartyEngine).t14);
defineProp(protoOf(WebPartyEngine), 'build', protoOf(WebPartyEngine).u14);
defineProp(protoOf(WebPartyEngine), 'highMotion', protoOf(WebPartyEngine).v14);
defineProp(protoOf(WebPartyEngine), 'heavy', protoOf(WebPartyEngine).w14);
defineProp(protoOf(WebPartyEngine), 'grit', protoOf(WebPartyEngine).x14);
defineProp(protoOf(WebPartyEngine), 'snare', protoOf(WebPartyEngine).y14);
defineProp(protoOf(WebPartyEngine), 'crash', protoOf(WebPartyEngine).z14);
defineProp(protoOf(WebPartyEngine), 'sub', protoOf(WebPartyEngine).a15);
defineProp(protoOf(WebPartyEngine), 'screech', protoOf(WebPartyEngine).b15);
defineProp(protoOf(WebPartyEngine), 'vocal', protoOf(WebPartyEngine).c15);
defineProp(protoOf(WebPartyEngine), 'vocalHit', protoOf(WebPartyEngine).d15);
defineProp(protoOf(WebPartyEngine), 'bpm', protoOf(WebPartyEngine).e15);
defineProp(protoOf(WebPartyEngine), 'spectrum', protoOf(WebPartyEngine).f15);
defineProp(protoOf(WebPartyEngine), 'hakkenOn', protoOf(WebPartyEngine).h15);
defineProp(protoOf(WebPartyEngine), 'hakkenFrame', protoOf(WebPartyEngine).vn);
defineProp(protoOf(WebPartyEngine), 'kokoFrame', protoOf(WebPartyEngine).i15);
defineProp(protoOf(WebPartyEngine), 'kokoFrameCount', protoOf(WebPartyEngine).j15);
defineProp(protoOf(WebPartyEngine), 'kokoSway', protoOf(WebPartyEngine).k15);
defineProp(protoOf(WebPartyEngine), 'kokoAct', protoOf(WebPartyEngine).l15);
defineProp(protoOf(WebPartyEngine), 'hakkenFrameCount', protoOf(WebPartyEngine).m15);
defineProp(protoOf(WebPartyEngine), 'kokoVisible', protoOf(WebPartyEngine).n15);
defineProp(protoOf(WebPartyEngine), 'kokoSide', protoOf(WebPartyEngine).o15);
defineProp(protoOf(WebPartyEngine), 'kokoInShow', protoOf(WebPartyEngine).p15);
defineProp(protoOf(WebPartyEngine), 'orbLayers', protoOf(WebPartyEngine).q15);
defineProp(protoOf(WebPartyEngine), 'orbOpen', protoOf(WebPartyEngine).r15);
defineProp(protoOf(WebPartyEngine), 'orbGlow', protoOf(WebPartyEngine).s15);
defineProp(protoOf(WebPartyEngine), 'orbDrift', protoOf(WebPartyEngine).t15);
defineProp(protoOf(WebPartyEngine), 'byMap', protoOf(WebPartyEngine).u15);
defineProp(protoOf(WebPartyEngine), 'msToDrop', protoOf(WebPartyEngine).v15);
//endregion
//region block: init
Companion_instance = new Companion();
Unit_instance = new Unit();
_stableSortingIsSupported = null;
Companion_instance_2 = new Companion_2();
Companion_instance_4 = new Companion_4();
Companion_instance_5 = new Companion_5();
Companion_instance_6 = new Companion_6();
EmptyIterator_instance = new EmptyIterator();
NaturalOrderComparator_instance = new NaturalOrderComparator();
Companion_instance_9 = new Companion_9();
Companion_instance_12 = new Companion_12();
Companion_instance_15 = new Companion_15();
GenreRules_instance = new GenreRules();
//endregion
//region block: exports
export {
  raveCoreVersion as raveCoreVersion,
  WebPartyEngine as WebPartyEngine,
  WebVocalStartAligner as WebVocalStartAligner,
};
//endregion

//# sourceMappingURL=AABrowser-rave-core.mjs.map
