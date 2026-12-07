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
initMetadataForClass(AbstractMutableList, 'AbstractMutableList', VOID, AbstractMutableCollection, [Collection, KtList]);
initMetadataForInterface(RandomAccess, 'RandomAccess');
initMetadataForClass(SubList, 'SubList', VOID, AbstractMutableList, [RandomAccess]);
initMetadataForClass(AbstractMap, 'AbstractMap', VOID, VOID, [KtMap]);
initMetadataForClass(AbstractMutableMap, 'AbstractMutableMap', VOID, AbstractMap, [KtMap]);
initMetadataForClass(AbstractMutableSet, 'AbstractMutableSet', VOID, AbstractMutableCollection, [Collection, KtSet]);
initMetadataForCompanion(Companion_1);
initMetadataForClass(ArrayList, 'ArrayList', ArrayList_init_$Create$, AbstractMutableList, [Collection, KtList, RandomAccess]);
initMetadataForClass(HashMap, 'HashMap', HashMap_init_$Create$, AbstractMutableMap, [KtMap]);
initMetadataForClass(HashMapKeys, 'HashMapKeys', VOID, AbstractMutableSet, [Collection, KtSet]);
initMetadataForClass(HashMapEntrySetBase, 'HashMapEntrySetBase', VOID, AbstractMutableSet, [Collection, KtSet]);
initMetadataForClass(HashMapEntrySet, 'HashMapEntrySet', VOID, HashMapEntrySetBase);
initMetadataForClass(HashMapKeysDefault$iterator$1);
initMetadataForClass(HashMapKeysDefault, 'HashMapKeysDefault', VOID, AbstractMutableSet);
initMetadataForClass(HashSet, 'HashSet', HashSet_init_$Create$, AbstractMutableSet, [Collection, KtSet]);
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
        tmp_0 = this.j5(entry);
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
initMetadataForClass(LinkedHashMap, 'LinkedHashMap', LinkedHashMap_init_$Create$, HashMap, [KtMap]);
initMetadataForClass(LinkedHashSet, 'LinkedHashSet', LinkedHashSet_init_$Create$, HashSet, [Collection, KtSet]);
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
initMetadataForClass(SubList_0, 'SubList', VOID, AbstractList, [RandomAccess]);
initMetadataForClass(IteratorImpl_0, 'IteratorImpl');
initMetadataForClass(ListIteratorImpl_0, 'ListIteratorImpl', VOID, IteratorImpl_0);
initMetadataForCompanion(Companion_4);
initMetadataForClass(AbstractMap$keys$1$iterator$1);
initMetadataForCompanion(Companion_5);
initMetadataForClass(AbstractSet, 'AbstractSet', VOID, AbstractCollection, [KtSet]);
initMetadataForClass(AbstractMap$keys$1, VOID, VOID, AbstractSet);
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
  return compareTo(value, this.t6()) >= 0 && compareTo(value, this.d9()) < 0;
}
initMetadataForInterface(OpenEndRange, 'OpenEndRange');
initMetadataForClass(IntRange, 'IntRange', VOID, IntProgression, [OpenEndRange]);
initMetadataForClass(IntProgressionIterator, 'IntProgressionIterator', VOID, IntIterator);
initMetadataForCompanion(Companion_9);
initMetadataForClass(OpenEndFloatRange, 'OpenEndFloatRange', VOID, VOID, [OpenEndRange]);
initMetadataForClass(DelimitedRangesSequence$iterator$1);
initMetadataForClass(DelimitedRangesSequence, 'DelimitedRangesSequence');
initMetadataForClass(Pair, 'Pair');
initMetadataForClass(Triple, 'Triple');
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
initMetadataForClass(MapTap, 'MapTap');
initMetadataForClass(sam$kotlin_Comparator$0_0, 'sam$kotlin_Comparator$0', VOID, VOID, [Comparator, FunctionAdapter]);
initMetadataForCompanion(Companion_13);
initMetadataForClass(sam$kotlin_Comparator$0_1, 'sam$kotlin_Comparator$0', VOID, VOID, [Comparator, FunctionAdapter]);
initMetadataForClass(SongMap, 'SongMap');
initMetadataForCompanion(Companion_14);
initMetadataForClass(SongMapFollower, 'SongMapFollower', SongMapFollower);
initMetadataForClass(MapSlot, 'MapSlot');
initMetadataForCompanion(Companion_15);
initMetadataForClass(sam$kotlin_Comparator$0_2, 'sam$kotlin_Comparator$0', VOID, VOID, [Comparator, FunctionAdapter]);
initMetadataForClass(SongMapRecorder, 'SongMapRecorder', SongMapRecorder);
initMetadataForClass(sam$kotlin_Comparator$0_3, 'sam$kotlin_Comparator$0', VOID, VOID, [Comparator, FunctionAdapter]);
initMetadataForObject(SongMapper, 'SongMapper');
initMetadataForClass(SongNote, 'SongNote');
initMetadataForClass(sam$kotlin_Comparator$0_4, 'sam$kotlin_Comparator$0', VOID, VOID, [Comparator, FunctionAdapter]);
initMetadataForClass(sam$kotlin_Comparator$0_5, 'sam$kotlin_Comparator$0', VOID, VOID, [Comparator, FunctionAdapter]);
initMetadataForCompanion(Companion_16);
initMetadataForClass(SongRecord, 'SongRecord', SongRecord);
initMetadataForCompanion(Companion_17);
initMetadataForClass(SyncResult, 'SyncResult');
initMetadataForClass(sam$kotlin_Comparator$0_6, 'sam$kotlin_Comparator$0', VOID, VOID, [Comparator, FunctionAdapter]);
initMetadataForObject(SongRecords, 'SongRecords');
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
function last(_this__u8e3s4) {
  if (_this__u8e3s4.o())
    throw NoSuchElementException_init_$Create$_0('List is empty.');
  return _this__u8e3s4.n(get_lastIndex_4(_this__u8e3s4));
}
function first(_this__u8e3s4) {
  if (_this__u8e3s4.o())
    throw NoSuchElementException_init_$Create$_0('List is empty.');
  return _this__u8e3s4.n(0);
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
function take(_this__u8e3s4, n) {
  // Inline function 'kotlin.require' call
  if (!(n >= 0)) {
    var message = 'Requested element count ' + n + ' is less than zero.';
    throw IllegalArgumentException_init_$Create$_0(toString_1(message));
  }
  if (n === 0)
    return emptyList();
  if (isInterface(_this__u8e3s4, Collection)) {
    if (n >= _this__u8e3s4.m())
      return toList_1(_this__u8e3s4);
    if (n === 1)
      return listOf(first_0(_this__u8e3s4));
  }
  var count = 0;
  var list = ArrayList_init_$Create$_0(n);
  var _iterator__ex2g4s = _this__u8e3s4.j();
  $l$loop: while (_iterator__ex2g4s.k()) {
    var item = _iterator__ex2g4s.l();
    list.i(item);
    count = count + 1 | 0;
    if (count === n)
      break $l$loop;
  }
  return optimizeReadOnlyList(list);
}
function maxWith(_this__u8e3s4, comparator) {
  var iterator = _this__u8e3s4.j();
  if (!iterator.k())
    throw NoSuchElementException_init_$Create$();
  var max = iterator.l();
  while (iterator.k()) {
    var e = iterator.l();
    if (comparator.compare(max, e) < 0)
      max = e;
  }
  return max;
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
function first_0(_this__u8e3s4) {
  if (isInterface(_this__u8e3s4, KtList))
    return first(_this__u8e3s4);
  else {
    var iterator = _this__u8e3s4.j();
    if (!iterator.k())
      throw NoSuchElementException_init_$Create$_0('Collection is empty.');
    return iterator.l();
  }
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
  this.f1_1 = name;
  this.g1_1 = ordinal;
}
protoOf(Enum).h1 = function (other) {
  return compareTo(this.g1_1, other.g1_1);
};
protoOf(Enum).d = function (other) {
  return this.h1(other instanceof Enum ? other : THROW_CCE());
};
protoOf(Enum).equals = function (other) {
  return this === other;
};
protoOf(Enum).hashCode = function () {
  return identityHashCode(this);
};
protoOf(Enum).toString = function () {
  return this.f1_1;
};
function toString_0(_this__u8e3s4) {
  var tmp1_elvis_lhs = _this__u8e3s4 == null ? null : toString_1(_this__u8e3s4);
  return tmp1_elvis_lhs == null ? 'null' : tmp1_elvis_lhs;
}
function Companion_0() {
  Companion_instance_0 = this;
  this.i1_1 = new Long(0, -2147483648);
  this.j1_1 = new Long(-1, 2147483647);
  this.k1_1 = 8;
  this.l1_1 = 64;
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
  this.m1_1 = low;
  this.n1_1 = high;
}
protoOf(Long).o1 = function (other) {
  return compare(this, other);
};
protoOf(Long).d = function (other) {
  return this.o1(other instanceof Long ? other : THROW_CCE());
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
  return _this__u8e3s4.m1_1;
}
function toNumber(_this__u8e3s4) {
  _init_properties_boxedLong_kt__v24qrw();
  return _this__u8e3s4.n1_1 * 4.294967296E9 + getLowBitsUnsigned(_this__u8e3s4);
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
  return _this__u8e3s4.n1_1 === other.n1_1 && _this__u8e3s4.m1_1 === other.m1_1;
}
function hashCode(l) {
  _init_properties_boxedLong_kt__v24qrw();
  return l.m1_1 ^ l.n1_1;
}
function fromInt(value) {
  _init_properties_boxedLong_kt__v24qrw();
  return new Long(value, value < 0 ? -1 : 0);
}
function isNegative(_this__u8e3s4) {
  _init_properties_boxedLong_kt__v24qrw();
  return _this__u8e3s4.n1_1 < 0;
}
function subtract(_this__u8e3s4, other) {
  _init_properties_boxedLong_kt__v24qrw();
  return add(_this__u8e3s4, negate(other));
}
function getLowBitsUnsigned(_this__u8e3s4) {
  _init_properties_boxedLong_kt__v24qrw();
  return _this__u8e3s4.m1_1 >= 0 ? _this__u8e3s4.m1_1 : 4.294967296E9 + _this__u8e3s4.m1_1;
}
function isZero(_this__u8e3s4) {
  _init_properties_boxedLong_kt__v24qrw();
  return _this__u8e3s4.n1_1 === 0 && _this__u8e3s4.m1_1 === 0;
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
  var a48 = _this__u8e3s4.n1_1 >>> 16 | 0;
  var a32 = _this__u8e3s4.n1_1 & 65535;
  var a16 = _this__u8e3s4.m1_1 >>> 16 | 0;
  var a00 = _this__u8e3s4.m1_1 & 65535;
  var b48 = other.n1_1 >>> 16 | 0;
  var b32 = other.n1_1 & 65535;
  var b16 = other.m1_1 >>> 16 | 0;
  var b00 = other.m1_1 & 65535;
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
  var a48 = _this__u8e3s4.n1_1 >>> 16 | 0;
  var a32 = _this__u8e3s4.n1_1 & 65535;
  var a16 = _this__u8e3s4.m1_1 >>> 16 | 0;
  var a00 = _this__u8e3s4.m1_1 & 65535;
  var b48 = other.n1_1 >>> 16 | 0;
  var b32 = other.n1_1 & 65535;
  var b16 = other.m1_1 >>> 16 | 0;
  var b00 = other.m1_1 & 65535;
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
  return (_this__u8e3s4.m1_1 & 1) === 1;
}
function lessThan(_this__u8e3s4, other) {
  _init_properties_boxedLong_kt__v24qrw();
  return compare(_this__u8e3s4, other) < 0;
}
function invert(_this__u8e3s4) {
  _init_properties_boxedLong_kt__v24qrw();
  return new Long(~_this__u8e3s4.m1_1, ~_this__u8e3s4.n1_1);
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
      return new Long(_this__u8e3s4.m1_1 >>> numBits_0 | 0 | _this__u8e3s4.n1_1 << (32 - numBits_0 | 0), _this__u8e3s4.n1_1 >> numBits_0);
    } else {
      return new Long(_this__u8e3s4.n1_1 >> (numBits_0 - 32 | 0), _this__u8e3s4.n1_1 >= 0 ? 0 : -1);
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
      return new Long(_this__u8e3s4.m1_1 << numBits_0, _this__u8e3s4.n1_1 << numBits_0 | (_this__u8e3s4.m1_1 >>> (32 - numBits_0 | 0) | 0));
    } else {
      return new Long(0, _this__u8e3s4.m1_1 << (numBits_0 - 32 | 0));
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
  return new Long(_this__u8e3s4.m1_1 & other.m1_1, _this__u8e3s4.n1_1 & other.n1_1);
}
function shiftRightUnsigned(_this__u8e3s4, numBits) {
  _init_properties_boxedLong_kt__v24qrw();
  var numBits_0 = numBits & 63;
  if (numBits_0 === 0) {
    return _this__u8e3s4;
  } else {
    if (numBits_0 < 32) {
      return new Long(_this__u8e3s4.m1_1 >>> numBits_0 | 0 | _this__u8e3s4.n1_1 << (32 - numBits_0 | 0), _this__u8e3s4.n1_1 >>> numBits_0 | 0);
    } else {
      var tmp;
      if (numBits_0 === 32) {
        tmp = new Long(_this__u8e3s4.n1_1, 0);
      } else {
        tmp = new Long(_this__u8e3s4.n1_1 >>> (numBits_0 - 32 | 0) | 0, 0);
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
  Companion_instance_4.r1(fromIndex, toIndex, _this__u8e3s4.length);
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
  Companion_instance_4.r1(fromIndex, toIndex, _this__u8e3s4.length);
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
      _this__u8e3s4.s1(index, _this__u8e3s4.n(reverseIndex));
      _this__u8e3s4.s1(reverseIndex, tmp);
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
  var index = binarySearchRange(Digit_getInstance().t1_1, ch);
  var diff = ch - Digit_getInstance().t1_1[index] | 0;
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
  tmp.t1_1 = new Int32Array([48, 1632, 1776, 1984, 2406, 2534, 2662, 2790, 2918, 3046, 3174, 3302, 3430, 3558, 3664, 3792, 3872, 4160, 4240, 6112, 6160, 6470, 6608, 6784, 6800, 6992, 7088, 7232, 7248, 42528, 43216, 43264, 43472, 43504, 43600, 44016, 65296]);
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
  Companion_instance_4.r1(startIndex, endIndex, source.length);
  var rangeSize = endIndex - startIndex | 0;
  Companion_instance_4.r1(destinationOffset, destinationOffset + rangeSize | 0, destination.length);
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
      list.s1(i, array[i]);
    }
     while (inductionVariable < last);
}
function AbstractMutableCollection() {
  AbstractCollection.call(this);
}
protoOf(AbstractMutableCollection).r = function (elements) {
  this.u1();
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
protoOf(AbstractMutableCollection).u1 = function () {
};
function IteratorImpl($outer) {
  this.x1_1 = $outer;
  this.v1_1 = 0;
  this.w1_1 = -1;
}
protoOf(IteratorImpl).k = function () {
  return this.v1_1 < this.x1_1.m();
};
protoOf(IteratorImpl).l = function () {
  if (!this.k())
    throw NoSuchElementException_init_$Create$();
  var tmp = this;
  var _unary__edvuaz = this.v1_1;
  this.v1_1 = _unary__edvuaz + 1 | 0;
  tmp.w1_1 = _unary__edvuaz;
  return this.x1_1.n(this.w1_1);
};
function ListIteratorImpl($outer, index) {
  this.b2_1 = $outer;
  IteratorImpl.call(this, $outer);
  Companion_instance_4.c2(index, this.b2_1.m());
  this.v1_1 = index;
}
function SubList(list, fromIndex, toIndex) {
  AbstractMutableList.call(this);
  this.e2_1 = list;
  this.f2_1 = fromIndex;
  this.g2_1 = 0;
  Companion_instance_4.r1(this.f2_1, toIndex, this.e2_1.m());
  this.g2_1 = toIndex - this.f2_1 | 0;
}
protoOf(SubList).h2 = function (index, element) {
  Companion_instance_4.c2(index, this.g2_1);
  this.e2_1.h2(this.f2_1 + index | 0, element);
  this.g2_1 = this.g2_1 + 1 | 0;
};
protoOf(SubList).n = function (index) {
  Companion_instance_4.j2(index, this.g2_1);
  return this.e2_1.n(this.f2_1 + index | 0);
};
protoOf(SubList).s1 = function (index, element) {
  Companion_instance_4.j2(index, this.g2_1);
  return this.e2_1.s1(this.f2_1 + index | 0, element);
};
protoOf(SubList).m = function () {
  return this.g2_1;
};
protoOf(SubList).u1 = function () {
  return this.e2_1.u1();
};
function AbstractMutableList() {
  AbstractMutableCollection.call(this);
  this.i2_1 = 0;
}
protoOf(AbstractMutableList).i = function (element) {
  this.u1();
  this.h2(this.m(), element);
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
protoOf(AbstractMutableList).y = function (fromIndex, toIndex) {
  return new SubList(this, fromIndex, toIndex);
};
protoOf(AbstractMutableList).equals = function (other) {
  if (other === this)
    return true;
  if (!(!(other == null) ? isInterface(other, KtList) : false))
    return false;
  return Companion_instance_4.k2(this, other);
};
protoOf(AbstractMutableList).hashCode = function () {
  return Companion_instance_4.l2(this);
};
function AbstractMutableMap() {
  AbstractMap.call(this);
  this.o2_1 = null;
  this.p2_1 = null;
}
protoOf(AbstractMutableMap).q2 = function () {
  return new HashMapKeysDefault(this);
};
protoOf(AbstractMutableMap).d1 = function () {
  var tmp0_elvis_lhs = this.o2_1;
  var tmp;
  if (tmp0_elvis_lhs == null) {
    // Inline function 'kotlin.also' call
    var this_0 = this.q2();
    this.o2_1 = this_0;
    tmp = this_0;
  } else {
    tmp = tmp0_elvis_lhs;
  }
  return tmp;
};
protoOf(AbstractMutableMap).u1 = function () {
};
function AbstractMutableSet() {
  AbstractMutableCollection.call(this);
}
protoOf(AbstractMutableSet).equals = function (other) {
  if (other === this)
    return true;
  if (!(!(other == null) ? isInterface(other, KtSet) : false))
    return false;
  return Companion_instance_6.v2(this, other);
};
protoOf(AbstractMutableSet).hashCode = function () {
  return Companion_instance_6.w2(this);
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
  tmp.x2_1 = this_0;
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
  Companion_instance_4.j2(index, $this.m());
  return index;
}
function insertionRangeCheck($this, index) {
  // Inline function 'kotlin.apply' call
  Companion_instance_4.c2(index, $this.m());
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
protoOf(ArrayList).s1 = function (index, element) {
  this.u1();
  rangeCheck(this, index);
  // Inline function 'kotlin.apply' call
  var this_0 = this.g_1[index];
  this.g_1[index] = element;
  return this_0;
};
protoOf(ArrayList).i = function (element) {
  this.u1();
  // Inline function 'kotlin.js.asDynamic' call
  this.g_1.push(element);
  this.i2_1 = this.i2_1 + 1 | 0;
  return true;
};
protoOf(ArrayList).h2 = function (index, element) {
  this.u1();
  // Inline function 'kotlin.js.asDynamic' call
  this.g_1.splice(insertionRangeCheck(this, index), 0, element);
  this.i2_1 = this.i2_1 + 1 | 0;
};
protoOf(ArrayList).r = function (elements) {
  this.u1();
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
  this.i2_1 = this.i2_1 + 1 | 0;
  return true;
};
protoOf(ArrayList).y2 = function (index) {
  this.u1();
  rangeCheck(this, index);
  this.i2_1 = this.i2_1 + 1 | 0;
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
protoOf(ArrayList).z2 = function () {
  this.u1();
  var tmp = this;
  // Inline function 'kotlin.emptyArray' call
  tmp.g_1 = [];
  this.i2_1 = this.i2_1 + 1 | 0;
};
protoOf(ArrayList).s = function (element) {
  return indexOf(this.g_1, element);
};
protoOf(ArrayList).toString = function () {
  return arrayToString(this.g_1);
};
protoOf(ArrayList).a3 = function () {
  return [].slice.call(this.g_1);
};
protoOf(ArrayList).toArray = function () {
  return this.a3();
};
protoOf(ArrayList).u1 = function () {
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
  $this.f3_1 = internalMap;
  return $this;
}
function HashMap_init_$Init$_0($this) {
  HashMap_init_$Init$(InternalHashMap_init_$Create$(), $this);
  return $this;
}
function HashMap_init_$Create$() {
  return HashMap_init_$Init$_0(objectCreate(protoOf(HashMap)));
}
function HashMap_init_$Init$_1(original, $this) {
  HashMap_init_$Init$(InternalHashMap_init_$Create$_1(original), $this);
  return $this;
}
protoOf(HashMap).z2 = function () {
  this.f3_1.z2();
};
protoOf(HashMap).b1 = function (key) {
  return this.f3_1.h3(key);
};
protoOf(HashMap).q2 = function () {
  return new HashMapKeys(this.f3_1);
};
protoOf(HashMap).e1 = function () {
  var tmp0_elvis_lhs = this.g3_1;
  var tmp;
  if (tmp0_elvis_lhs == null) {
    // Inline function 'kotlin.also' call
    var this_0 = new HashMapEntrySet(this.f3_1);
    this.g3_1 = this_0;
    tmp = this_0;
  } else {
    tmp = tmp0_elvis_lhs;
  }
  return tmp;
};
protoOf(HashMap).c1 = function (key) {
  return this.f3_1.c1(key);
};
protoOf(HashMap).r2 = function (key, value) {
  return this.f3_1.r2(key, value);
};
protoOf(HashMap).m = function () {
  return this.f3_1.m();
};
function HashMap() {
  this.g3_1 = null;
}
function HashMapKeys(backing) {
  AbstractMutableSet.call(this);
  this.i3_1 = backing;
}
protoOf(HashMapKeys).m = function () {
  return this.i3_1.m();
};
protoOf(HashMapKeys).o = function () {
  return this.i3_1.m() === 0;
};
protoOf(HashMapKeys).p = function (element) {
  return this.i3_1.h3(element);
};
protoOf(HashMapKeys).i = function (element) {
  throw UnsupportedOperationException_init_$Create$();
};
protoOf(HashMapKeys).r = function (elements) {
  throw UnsupportedOperationException_init_$Create$();
};
protoOf(HashMapKeys).j = function () {
  return this.i3_1.j3();
};
protoOf(HashMapKeys).u1 = function () {
  return this.i3_1.k3();
};
function HashMapEntrySet(backing) {
  HashMapEntrySetBase.call(this, backing);
}
protoOf(HashMapEntrySet).j = function () {
  return this.m3_1.n3();
};
function HashMapEntrySetBase(backing) {
  AbstractMutableSet.call(this);
  this.m3_1 = backing;
}
protoOf(HashMapEntrySetBase).m = function () {
  return this.m3_1.m();
};
protoOf(HashMapEntrySetBase).o = function () {
  return this.m3_1.m() === 0;
};
protoOf(HashMapEntrySetBase).o3 = function (element) {
  return this.m3_1.q3(element);
};
protoOf(HashMapEntrySetBase).p = function (element) {
  if (!(!(element == null) ? isInterface(element, Entry) : false))
    return false;
  return this.o3((!(element == null) ? isInterface(element, Entry) : false) ? element : THROW_CCE());
};
protoOf(HashMapEntrySetBase).p3 = function (element) {
  throw UnsupportedOperationException_init_$Create$();
};
protoOf(HashMapEntrySetBase).i = function (element) {
  return this.p3((!(element == null) ? isInterface(element, Entry) : false) ? element : THROW_CCE());
};
protoOf(HashMapEntrySetBase).r = function (elements) {
  throw UnsupportedOperationException_init_$Create$();
};
protoOf(HashMapEntrySetBase).x = function (elements) {
  return this.m3_1.r3(elements);
};
protoOf(HashMapEntrySetBase).u1 = function () {
  return this.m3_1.k3();
};
function HashMapKeysDefault$iterator$1($entryIterator) {
  this.s3_1 = $entryIterator;
}
protoOf(HashMapKeysDefault$iterator$1).k = function () {
  return this.s3_1.k();
};
protoOf(HashMapKeysDefault$iterator$1).l = function () {
  return this.s3_1.l().z();
};
function HashMapKeysDefault(backingMap) {
  AbstractMutableSet.call(this);
  this.t3_1 = backingMap;
}
protoOf(HashMapKeysDefault).u3 = function (element) {
  throw UnsupportedOperationException_init_$Create$_0('Add is not supported on keys');
};
protoOf(HashMapKeysDefault).i = function (element) {
  return this.u3(element);
};
protoOf(HashMapKeysDefault).h3 = function (element) {
  return this.t3_1.b1(element);
};
protoOf(HashMapKeysDefault).p = function (element) {
  if (!true)
    return false;
  return this.h3(element);
};
protoOf(HashMapKeysDefault).j = function () {
  var entryIterator = this.t3_1.e1().j();
  return new HashMapKeysDefault$iterator$1(entryIterator);
};
protoOf(HashMapKeysDefault).m = function () {
  return this.t3_1.m();
};
protoOf(HashMapKeysDefault).u1 = function () {
  return this.t3_1.u1();
};
function HashSet_init_$Init$(map, $this) {
  AbstractMutableSet.call($this);
  HashSet.call($this);
  $this.v3_1 = map;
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
    $this.v3_1.r2(element, true);
  }
  return $this;
}
function HashSet_init_$Init$_2(initialCapacity, loadFactor, $this) {
  HashSet_init_$Init$(InternalHashMap_init_$Create$_2(initialCapacity, loadFactor), $this);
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
  return this.v3_1.r2(element, true) == null;
};
protoOf(HashSet).p = function (element) {
  return this.v3_1.h3(element);
};
protoOf(HashSet).o = function () {
  return this.v3_1.m() === 0;
};
protoOf(HashSet).j = function () {
  return this.v3_1.j3();
};
protoOf(HashSet).m = function () {
  return this.v3_1.m();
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
  if (!($this.g4_1.d4_1 === $this.i4_1))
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
function InternalHashMap_init_$Init$_1(original, $this) {
  InternalHashMap_init_$Init$_0(original.m(), $this);
  $this.j4(original);
  return $this;
}
function InternalHashMap_init_$Create$_1(original) {
  return InternalHashMap_init_$Init$_1(original, objectCreate(protoOf(InternalHashMap)));
}
function InternalHashMap_init_$Init$_2(initialCapacity, loadFactor, $this) {
  InternalHashMap_init_$Init$_0(initialCapacity, $this);
  // Inline function 'kotlin.require' call
  if (!(loadFactor > 0)) {
    var message = 'Non-positive load factor: ' + loadFactor;
    throw IllegalArgumentException_init_$Create$_0(toString_1(message));
  }
  return $this;
}
function InternalHashMap_init_$Create$_2(initialCapacity, loadFactor) {
  return InternalHashMap_init_$Init$_2(initialCapacity, loadFactor, objectCreate(protoOf(InternalHashMap)));
}
function _get_capacity__a9k9f3($this) {
  return $this.w3_1.length;
}
function _get_hashSize__tftcho($this) {
  return $this.z3_1.length;
}
function registerModification($this) {
  $this.d4_1 = $this.d4_1 + 1 | 0;
}
function ensureExtraCapacity($this, n) {
  if (shouldCompact($this, n)) {
    compact($this, true);
  } else {
    ensureCapacity($this, $this.b4_1 + n | 0);
  }
}
function shouldCompact($this, extraCapacity) {
  var spareCapacity = _get_capacity__a9k9f3($this) - $this.b4_1 | 0;
  var gaps = $this.b4_1 - $this.m() | 0;
  return spareCapacity < extraCapacity && (gaps + spareCapacity | 0) >= extraCapacity && gaps >= (_get_capacity__a9k9f3($this) / 4 | 0);
}
function ensureCapacity($this, minCapacity) {
  if (minCapacity < 0)
    throw RuntimeException_init_$Create$_0('too many elements');
  if (minCapacity > _get_capacity__a9k9f3($this)) {
    var newSize = Companion_instance_4.k4(_get_capacity__a9k9f3($this), minCapacity);
    $this.w3_1 = copyOfUninitializedElements($this.w3_1, newSize);
    var tmp = $this;
    var tmp0_safe_receiver = $this.x3_1;
    tmp.x3_1 = tmp0_safe_receiver == null ? null : copyOfUninitializedElements(tmp0_safe_receiver, newSize);
    $this.y3_1 = copyOf($this.y3_1, newSize);
    var newHashSize = computeHashSize(Companion_instance_2, newSize);
    if (newHashSize > _get_hashSize__tftcho($this)) {
      rehash($this, newHashSize);
    }
  }
}
function allocateValuesArray($this) {
  var curValuesArray = $this.x3_1;
  if (!(curValuesArray == null))
    return curValuesArray;
  var newValuesArray = arrayOfUninitializedElements(_get_capacity__a9k9f3($this));
  $this.x3_1 = newValuesArray;
  return newValuesArray;
}
function hash($this, key) {
  return key == null ? 0 : imul_0(hashCode_0(key), -1640531527) >>> $this.c4_1 | 0;
}
function compact($this, updateHashArray) {
  var i = 0;
  var j = 0;
  var valuesArray = $this.x3_1;
  while (i < $this.b4_1) {
    var hash = $this.y3_1[i];
    if (hash >= 0) {
      $this.w3_1[j] = $this.w3_1[i];
      if (!(valuesArray == null)) {
        valuesArray[j] = valuesArray[i];
      }
      if (updateHashArray) {
        $this.y3_1[j] = hash;
        $this.z3_1[hash] = j + 1 | 0;
      }
      j = j + 1 | 0;
    }
    i = i + 1 | 0;
  }
  resetRange($this.w3_1, j, $this.b4_1);
  if (valuesArray == null)
    null;
  else {
    resetRange(valuesArray, j, $this.b4_1);
  }
  $this.b4_1 = j;
}
function rehash($this, newHashSize) {
  registerModification($this);
  if ($this.b4_1 > $this.e4_1) {
    compact($this, false);
  }
  $this.z3_1 = new Int32Array(newHashSize);
  $this.c4_1 = computeShift(Companion_instance_2, newHashSize);
  var i = 0;
  while (i < $this.b4_1) {
    var _unary__edvuaz = i;
    i = _unary__edvuaz + 1 | 0;
    if (!putRehash($this, _unary__edvuaz)) {
      throw IllegalStateException_init_$Create$_0('This cannot happen with fixed magic multiplier and grow-only hash array. Have object hashCodes changed?');
    }
  }
}
function putRehash($this, i) {
  var hash_0 = hash($this, $this.w3_1[i]);
  var probesLeft = $this.a4_1;
  while (true) {
    var index = $this.z3_1[hash_0];
    if (index === 0) {
      $this.z3_1[hash_0] = i + 1 | 0;
      $this.y3_1[i] = hash_0;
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
  var probesLeft = $this.a4_1;
  while (true) {
    var index = $this.z3_1[hash_0];
    if (index === 0)
      return -1;
    if (equals($this.w3_1[index - 1 | 0], key))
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
  $this.k3();
  retry: while (true) {
    var hash_0 = hash($this, key);
    var tentativeMaxProbeDistance = coerceAtMost(imul_0($this.a4_1, 2), _get_hashSize__tftcho($this) / 2 | 0);
    var probeDistance = 0;
    while (true) {
      var index = $this.z3_1[hash_0];
      if (index === 0) {
        if ($this.b4_1 >= _get_capacity__a9k9f3($this)) {
          ensureExtraCapacity($this, 1);
          continue retry;
        }
        var _unary__edvuaz = $this.b4_1;
        $this.b4_1 = _unary__edvuaz + 1 | 0;
        var putIndex = _unary__edvuaz;
        $this.w3_1[putIndex] = key;
        $this.y3_1[putIndex] = hash_0;
        $this.z3_1[hash_0] = putIndex + 1 | 0;
        $this.e4_1 = $this.e4_1 + 1 | 0;
        registerModification($this);
        if (probeDistance > $this.a4_1)
          $this.a4_1 = probeDistance;
        return putIndex;
      }
      if (equals($this.w3_1[index - 1 | 0], key)) {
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
  return $this.e4_1 === other.m() && $this.r3(other.e1());
}
function putEntry($this, entry) {
  var index = addKey($this, entry.z());
  var valuesArray = allocateValuesArray($this);
  if (index >= 0) {
    valuesArray[index] = entry.a1();
    return true;
  }
  var oldValue = valuesArray[(-index | 0) - 1 | 0];
  if (!equals(entry.a1(), oldValue)) {
    valuesArray[(-index | 0) - 1 | 0] = entry.a1();
    return true;
  }
  return false;
}
function putAllEntries($this, from) {
  if (from.o())
    return false;
  ensureExtraCapacity($this, from.m());
  var it = from.j();
  var updated = false;
  while (it.k()) {
    if (putEntry($this, it.l()))
      updated = true;
  }
  return updated;
}
function Companion_2() {
  this.l4_1 = -1640531527;
  this.m4_1 = 8;
  this.n4_1 = 2;
  this.o4_1 = -1;
}
var Companion_instance_2;
function Companion_getInstance_2() {
  return Companion_instance_2;
}
function Itr(map) {
  this.p4_1 = map;
  this.q4_1 = 0;
  this.r4_1 = -1;
  this.s4_1 = this.p4_1.d4_1;
  this.t4();
}
protoOf(Itr).t4 = function () {
  while (this.q4_1 < this.p4_1.b4_1 && this.p4_1.y3_1[this.q4_1] < 0) {
    this.q4_1 = this.q4_1 + 1 | 0;
  }
};
protoOf(Itr).k = function () {
  return this.q4_1 < this.p4_1.b4_1;
};
protoOf(Itr).u4 = function () {
  if (!(this.p4_1.d4_1 === this.s4_1))
    throw ConcurrentModificationException_init_$Create$();
};
function KeysItr(map) {
  Itr.call(this, map);
}
protoOf(KeysItr).l = function () {
  this.u4();
  if (this.q4_1 >= this.p4_1.b4_1)
    throw NoSuchElementException_init_$Create$();
  var tmp = this;
  var _unary__edvuaz = this.q4_1;
  this.q4_1 = _unary__edvuaz + 1 | 0;
  tmp.r4_1 = _unary__edvuaz;
  var result = this.p4_1.w3_1[this.r4_1];
  this.t4();
  return result;
};
function EntriesItr(map) {
  Itr.call(this, map);
}
protoOf(EntriesItr).l = function () {
  this.u4();
  if (this.q4_1 >= this.p4_1.b4_1)
    throw NoSuchElementException_init_$Create$();
  var tmp = this;
  var _unary__edvuaz = this.q4_1;
  this.q4_1 = _unary__edvuaz + 1 | 0;
  tmp.r4_1 = _unary__edvuaz;
  var result = new EntryRef(this.p4_1, this.r4_1);
  this.t4();
  return result;
};
protoOf(EntriesItr).d5 = function () {
  if (this.q4_1 >= this.p4_1.b4_1)
    throw NoSuchElementException_init_$Create$();
  var tmp = this;
  var _unary__edvuaz = this.q4_1;
  this.q4_1 = _unary__edvuaz + 1 | 0;
  tmp.r4_1 = _unary__edvuaz;
  // Inline function 'kotlin.hashCode' call
  var tmp0_safe_receiver = this.p4_1.w3_1[this.r4_1];
  var tmp1_elvis_lhs = tmp0_safe_receiver == null ? null : hashCode_0(tmp0_safe_receiver);
  var tmp_0 = tmp1_elvis_lhs == null ? 0 : tmp1_elvis_lhs;
  // Inline function 'kotlin.hashCode' call
  var tmp0_safe_receiver_0 = ensureNotNull(this.p4_1.x3_1)[this.r4_1];
  var tmp1_elvis_lhs_0 = tmp0_safe_receiver_0 == null ? null : hashCode_0(tmp0_safe_receiver_0);
  var result = tmp_0 ^ (tmp1_elvis_lhs_0 == null ? 0 : tmp1_elvis_lhs_0);
  this.t4();
  return result;
};
protoOf(EntriesItr).e5 = function (sb) {
  if (this.q4_1 >= this.p4_1.b4_1)
    throw NoSuchElementException_init_$Create$();
  var tmp = this;
  var _unary__edvuaz = this.q4_1;
  this.q4_1 = _unary__edvuaz + 1 | 0;
  tmp.r4_1 = _unary__edvuaz;
  var key = this.p4_1.w3_1[this.r4_1];
  if (equals(key, this.p4_1))
    sb.h5('(this Map)');
  else
    sb.g5(key);
  sb.i5(_Char___init__impl__6a9atx(61));
  var value = ensureNotNull(this.p4_1.x3_1)[this.r4_1];
  if (equals(value, this.p4_1))
    sb.h5('(this Map)');
  else
    sb.g5(value);
  this.t4();
};
function EntryRef(map, index) {
  this.g4_1 = map;
  this.h4_1 = index;
  this.i4_1 = this.g4_1.d4_1;
}
protoOf(EntryRef).z = function () {
  checkForComodification(this);
  return this.g4_1.w3_1[this.h4_1];
};
protoOf(EntryRef).a1 = function () {
  checkForComodification(this);
  return ensureNotNull(this.g4_1.x3_1)[this.h4_1];
};
protoOf(EntryRef).equals = function (other) {
  var tmp;
  var tmp_0;
  if (!(other == null) ? isInterface(other, Entry) : false) {
    tmp_0 = equals(other.z(), this.z());
  } else {
    tmp_0 = false;
  }
  if (tmp_0) {
    tmp = equals(other.a1(), this.a1());
  } else {
    tmp = false;
  }
  return tmp;
};
protoOf(EntryRef).hashCode = function () {
  // Inline function 'kotlin.hashCode' call
  var tmp0_safe_receiver = this.z();
  var tmp1_elvis_lhs = tmp0_safe_receiver == null ? null : hashCode_0(tmp0_safe_receiver);
  var tmp = tmp1_elvis_lhs == null ? 0 : tmp1_elvis_lhs;
  // Inline function 'kotlin.hashCode' call
  var tmp0_safe_receiver_0 = this.a1();
  var tmp1_elvis_lhs_0 = tmp0_safe_receiver_0 == null ? null : hashCode_0(tmp0_safe_receiver_0);
  return tmp ^ (tmp1_elvis_lhs_0 == null ? 0 : tmp1_elvis_lhs_0);
};
protoOf(EntryRef).toString = function () {
  return toString_0(this.z()) + '=' + toString_0(this.a1());
};
function InternalHashMap(keysArray, valuesArray, presenceArray, hashArray, maxProbeDistance, length) {
  this.w3_1 = keysArray;
  this.x3_1 = valuesArray;
  this.y3_1 = presenceArray;
  this.z3_1 = hashArray;
  this.a4_1 = maxProbeDistance;
  this.b4_1 = length;
  this.c4_1 = computeShift(Companion_instance_2, _get_hashSize__tftcho(this));
  this.d4_1 = 0;
  this.e4_1 = 0;
  this.f4_1 = false;
}
protoOf(InternalHashMap).m = function () {
  return this.e4_1;
};
protoOf(InternalHashMap).c1 = function (key) {
  var index = findKey(this, key);
  if (index < 0)
    return null;
  return ensureNotNull(this.x3_1)[index];
};
protoOf(InternalHashMap).h3 = function (key) {
  return findKey(this, key) >= 0;
};
protoOf(InternalHashMap).r2 = function (key, value) {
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
protoOf(InternalHashMap).j4 = function (from) {
  this.k3();
  putAllEntries(this, from.e1());
};
protoOf(InternalHashMap).z2 = function () {
  this.k3();
  var inductionVariable = 0;
  var last = this.b4_1 - 1 | 0;
  if (inductionVariable <= last)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var hash = this.y3_1[i];
      if (hash >= 0) {
        this.z3_1[hash] = 0;
        this.y3_1[i] = -1;
      }
    }
     while (!(i === last));
  resetRange(this.w3_1, 0, this.b4_1);
  var tmp0_safe_receiver = this.x3_1;
  if (tmp0_safe_receiver == null)
    null;
  else {
    resetRange(tmp0_safe_receiver, 0, this.b4_1);
  }
  this.e4_1 = 0;
  this.b4_1 = 0;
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
  var it = this.n3();
  while (it.k()) {
    result = result + it.d5() | 0;
  }
  return result;
};
protoOf(InternalHashMap).toString = function () {
  var sb = StringBuilder_init_$Create$(2 + imul_0(this.e4_1, 3) | 0);
  sb.h5('{');
  var i = 0;
  var it = this.n3();
  while (it.k()) {
    if (i > 0) {
      sb.h5(', ');
    }
    it.e5(sb);
    i = i + 1 | 0;
  }
  sb.h5('}');
  return sb.toString();
};
protoOf(InternalHashMap).k3 = function () {
  if (this.f4_1)
    throw UnsupportedOperationException_init_$Create$();
};
protoOf(InternalHashMap).q3 = function (entry) {
  var index = findKey(this, entry.z());
  if (index < 0)
    return false;
  return equals(ensureNotNull(this.x3_1)[index], entry.a1());
};
protoOf(InternalHashMap).j5 = function (entry) {
  return this.q3(isInterface(entry, Entry) ? entry : THROW_CCE());
};
protoOf(InternalHashMap).j3 = function () {
  return new KeysItr(this);
};
protoOf(InternalHashMap).n3 = function () {
  return new EntriesItr(this);
};
function InternalMap() {
}
function LinkedHashMap_init_$Init$($this) {
  HashMap_init_$Init$_0($this);
  LinkedHashMap.call($this);
  return $this;
}
function LinkedHashMap_init_$Create$() {
  return LinkedHashMap_init_$Init$(objectCreate(protoOf(LinkedHashMap)));
}
function LinkedHashMap_init_$Init$_0(original, $this) {
  HashMap_init_$Init$_1(original, $this);
  LinkedHashMap.call($this);
  return $this;
}
function LinkedHashMap_init_$Create$_0(original) {
  return LinkedHashMap_init_$Init$_0(original, objectCreate(protoOf(LinkedHashMap)));
}
protoOf(LinkedHashMap).u1 = function () {
  return this.f3_1.k3();
};
function LinkedHashMap() {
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
protoOf(LinkedHashSet).u1 = function () {
  return this.v3_1.k3();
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
  this.t5_1 = jClass;
  this.u5_1 = simpleName;
  this.v5_1 = isInstanceFunction;
}
protoOf(PrimitiveKClassImpl).w5 = function () {
  return this.t5_1;
};
protoOf(PrimitiveKClassImpl).x5 = function () {
  return this.u5_1;
};
function KClassImpl() {
}
protoOf(KClassImpl).equals = function (other) {
  var tmp;
  if (other instanceof NothingKClassImpl) {
    tmp = false;
  } else {
    if (other instanceof KClassImpl) {
      tmp = (equals(this.w5(), other.w5()) && this.x5() == other.x5());
    } else {
      tmp = false;
    }
  }
  return tmp;
};
protoOf(KClassImpl).hashCode = function () {
  var tmp0_safe_receiver = this.x5();
  var tmp1_elvis_lhs = tmp0_safe_receiver == null ? null : getStringHashCode(tmp0_safe_receiver);
  return tmp1_elvis_lhs == null ? 0 : tmp1_elvis_lhs;
};
protoOf(KClassImpl).toString = function () {
  return 'class ' + this.x5();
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
  this.f5_1 = content;
}
protoOf(StringBuilder).a = function () {
  // Inline function 'kotlin.js.asDynamic' call
  return this.f5_1.length;
};
protoOf(StringBuilder).b = function (index) {
  // Inline function 'kotlin.text.getOrElse' call
  var this_0 = this.f5_1;
  var tmp;
  if (0 <= index ? index <= (charSequenceLength(this_0) - 1 | 0) : false) {
    tmp = charSequenceGet(this_0, index);
  } else {
    throw IndexOutOfBoundsException_init_$Create$_0('index: ' + index + ', length: ' + this.a() + '}');
  }
  return tmp;
};
protoOf(StringBuilder).c = function (startIndex, endIndex) {
  return substring(this.f5_1, startIndex, endIndex);
};
protoOf(StringBuilder).i5 = function (value) {
  this.f5_1 = this.f5_1 + toString(value);
  return this;
};
protoOf(StringBuilder).e = function (value) {
  this.f5_1 = this.f5_1 + toString_0(value);
  return this;
};
protoOf(StringBuilder).y5 = function (value, startIndex, endIndex) {
  return this.z5(value == null ? 'null' : value, startIndex, endIndex);
};
protoOf(StringBuilder).g5 = function (value) {
  this.f5_1 = this.f5_1 + toString_0(value);
  return this;
};
protoOf(StringBuilder).a6 = function (value) {
  return this.h5(value.toString());
};
protoOf(StringBuilder).b6 = function (value) {
  return this.h5(value.toString());
};
protoOf(StringBuilder).h5 = function (value) {
  var tmp = this;
  var tmp_0 = this.f5_1;
  tmp.f5_1 = tmp_0 + (value == null ? 'null' : value);
  return this;
};
protoOf(StringBuilder).toString = function () {
  return this.f5_1;
};
protoOf(StringBuilder).z5 = function (value, startIndex, endIndex) {
  var stringCsq = toString_1(value);
  Companion_instance_4.c6(startIndex, endIndex, stringCsq.length);
  this.f5_1 = this.f5_1 + substring(stringCsq, startIndex, endIndex);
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
  this.d6_1 = new RegExp('[\\\\^$*+?.()|[\\]{}]', 'g');
  this.e6_1 = new RegExp('[\\\\$]', 'g');
  this.f6_1 = new RegExp('\\$', 'g');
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
  this.g6_1 = pattern;
  this.h6_1 = toSet_0(options);
  this.i6_1 = new RegExp(pattern, toFlags(options, 'gu'));
  this.j6_1 = null;
  this.k6_1 = null;
}
protoOf(Regex).l6 = function (input, startIndex) {
  if (startIndex < 0 || startIndex > charSequenceLength(input)) {
    throw IndexOutOfBoundsException_init_$Create$_0('Start index out of bounds: ' + startIndex + ', input length: ' + charSequenceLength(input));
  }
  return findNext(this.i6_1, toString_1(input), startIndex, this.i6_1);
};
protoOf(Regex).m6 = function (input, startIndex, $super) {
  startIndex = startIndex === VOID ? 0 : startIndex;
  return $super === VOID ? this.l6(input, startIndex) : $super.l6.call(this, input, startIndex);
};
protoOf(Regex).n6 = function (input, replacement) {
  if (!contains_2(replacement, _Char___init__impl__6a9atx(92)) && !contains_2(replacement, _Char___init__impl__6a9atx(36))) {
    var tmp0 = toString_1(input);
    // Inline function 'kotlin.text.nativeReplace' call
    var pattern = this.i6_1;
    // Inline function 'kotlin.js.asDynamic' call
    return tmp0.replace(pattern, replacement);
  }
  return this.o6(input, Regex$replace$lambda(replacement));
};
protoOf(Regex).o6 = function (input, transform) {
  var match = this.m6(input);
  if (match == null)
    return toString_1(input);
  var lastStart = 0;
  var length = charSequenceLength(input);
  var sb = StringBuilder_init_$Create$(length);
  do {
    var foundMatch = ensureNotNull(match);
    sb.y5(input, lastStart, foundMatch.p6().t6());
    sb.e(transform(foundMatch));
    lastStart = foundMatch.p6().u6() + 1 | 0;
    match = foundMatch.l();
  }
   while (lastStart < length && !(match == null));
  if (lastStart < length) {
    sb.y5(input, lastStart, length);
  }
  return sb.toString();
};
protoOf(Regex).toString = function () {
  return this.i6_1.toString();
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
  this.x6_1 = value;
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
      result.i5(charCodeAt(replacement, _unary__edvuaz_0));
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
        var tmp0_safe_receiver = get(match.y6(), groupName);
        var tmp1_elvis_lhs = tmp0_safe_receiver == null ? null : tmp0_safe_receiver.z6_1;
        result.h5(tmp1_elvis_lhs == null ? '' : tmp1_elvis_lhs);
        index = endIndex + 1 | 0;
      } else {
        var containsArg = charCodeAt(replacement, index);
        if (!(_Char___init__impl__6a9atx(48) <= containsArg ? containsArg <= _Char___init__impl__6a9atx(57) : false))
          throw IllegalArgumentException_init_$Create$_0('Invalid capturing group reference');
        var groups = match.y6();
        var endIndex_0 = readGroupIndex(replacement, index, groups.m());
        var groupIndex = toInt(substring(replacement, index, endIndex_0));
        if (groupIndex >= groups.m())
          throw IndexOutOfBoundsException_init_$Create$_0('Group with index ' + groupIndex + ' does not exist');
        var tmp2_safe_receiver = groups.n(groupIndex);
        var tmp3_elvis_lhs = tmp2_safe_receiver == null ? null : tmp2_safe_receiver.z6_1;
        result.h5(tmp3_elvis_lhs == null ? '' : tmp3_elvis_lhs);
        index = endIndex_0;
      }
    } else {
      result.i5(char);
    }
  }
  return result.toString();
}
function MatchGroup(value) {
  this.z6_1 = value;
}
protoOf(MatchGroup).toString = function () {
  return 'MatchGroup(value=' + this.z6_1 + ')';
};
protoOf(MatchGroup).hashCode = function () {
  return getStringHashCode(this.z6_1);
};
protoOf(MatchGroup).equals = function (other) {
  if (this === other)
    return true;
  if (!(other instanceof MatchGroup))
    return false;
  if (!(this.z6_1 === other.z6_1))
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
  return namedGroups.a7(name);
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
  return it.x6_1;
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
  if (index < get_lastIndex_5($this.j7_1)) {
    // Inline function 'kotlin.js.asDynamic' call
    // Inline function 'kotlin.js.unsafeCast' call
    var code1 = $this.j7_1.charCodeAt(index);
    if (55296 <= code1 ? code1 <= 56319 : false) {
      // Inline function 'kotlin.js.asDynamic' call
      // Inline function 'kotlin.js.unsafeCast' call
      var code2 = $this.j7_1.charCodeAt(index + 1 | 0);
      if (56320 <= code2 ? code2 <= 57343 : false) {
        return index + 2 | 0;
      }
    }
  }
  return index + 1 | 0;
}
function findNext$1$groups$1($match, this$0) {
  this.b7_1 = $match;
  this.c7_1 = this$0;
  AbstractCollection.call(this);
}
protoOf(findNext$1$groups$1).m = function () {
  return this.b7_1.length;
};
protoOf(findNext$1$groups$1).j = function () {
  var tmp = asSequence(get_indices_2(this));
  return map(tmp, findNext$o$groups$o$iterator$lambda(this)).j();
};
protoOf(findNext$1$groups$1).n = function (index) {
  // Inline function 'kotlin.js.get' call
  // Inline function 'kotlin.js.asDynamic' call
  var tmp0_safe_receiver = this.b7_1[index];
  var tmp;
  if (tmp0_safe_receiver == null) {
    tmp = null;
  } else {
    // Inline function 'kotlin.let' call
    tmp = new MatchGroup(tmp0_safe_receiver);
  }
  return tmp;
};
protoOf(findNext$1$groups$1).a7 = function (name) {
  // Inline function 'kotlin.js.asDynamic' call
  var tmp0_elvis_lhs = this.b7_1.groups;
  var tmp;
  if (tmp0_elvis_lhs == null) {
    throw IllegalArgumentException_init_$Create$_0('Capturing group with name {' + name + '} does not exist. No named capturing group was defined in Regex');
  } else {
    tmp = tmp0_elvis_lhs;
  }
  var groups = tmp;
  if (!hasOwnPrototypeProperty(this.c7_1, groups, name))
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
  this.k7_1 = $match;
  AbstractList.call(this);
}
protoOf(findNext$1$groupValues$1).m = function () {
  return this.k7_1.length;
};
protoOf(findNext$1$groupValues$1).n = function (index) {
  // Inline function 'kotlin.js.get' call
  // Inline function 'kotlin.js.asDynamic' call
  var tmp0_elvis_lhs = this.k7_1[index];
  return tmp0_elvis_lhs == null ? '' : tmp0_elvis_lhs;
};
function findNext$1($range, $match, $nextPattern, $input) {
  this.g7_1 = $range;
  this.h7_1 = $match;
  this.i7_1 = $nextPattern;
  this.j7_1 = $input;
  this.d7_1 = $range;
  var tmp = this;
  tmp.e7_1 = new findNext$1$groups$1($match, this);
  this.f7_1 = null;
}
protoOf(findNext$1).p6 = function () {
  return this.d7_1;
};
protoOf(findNext$1).y6 = function () {
  return this.e7_1;
};
protoOf(findNext$1).l7 = function () {
  if (this.f7_1 == null) {
    var tmp = this;
    tmp.f7_1 = new findNext$1$groupValues$1(this.h7_1);
  }
  return ensureNotNull(this.f7_1);
};
protoOf(findNext$1).l = function () {
  return findNext(this.i7_1, this.j7_1, this.g7_1.o() ? advanceToNextCharacter(this, this.g7_1.t6()) : this.g7_1.u6() + 1 | 0, this.i7_1);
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
function substring_0(_this__u8e3s4, startIndex) {
  _init_properties_stringJs_kt__bg7zye();
  // Inline function 'kotlin.js.asDynamic' call
  return _this__u8e3s4.substring(startIndex);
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
  this.m7_1 = function_0;
}
protoOf(sam$kotlin_Comparator$0).n7 = function (a, b) {
  return this.m7_1(a, b);
};
protoOf(sam$kotlin_Comparator$0).compare = function (a, b) {
  return this.n7(a, b);
};
protoOf(sam$kotlin_Comparator$0).p1 = function () {
  return this.m7_1;
};
protoOf(sam$kotlin_Comparator$0).equals = function (other) {
  var tmp;
  if (!(other == null) ? isInterface(other, Comparator) : false) {
    var tmp_0;
    if (!(other == null) ? isInterface(other, FunctionAdapter) : false) {
      tmp_0 = equals(this.p1(), other.p1());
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
  return hashCode_0(this.p1());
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
function SubList_0(list, fromIndex, toIndex) {
  AbstractList.call(this);
  this.o7_1 = list;
  this.p7_1 = fromIndex;
  this.q7_1 = 0;
  Companion_instance_4.r1(this.p7_1, toIndex, this.o7_1.m());
  this.q7_1 = toIndex - this.p7_1 | 0;
}
protoOf(SubList_0).n = function (index) {
  Companion_instance_4.j2(index, this.q7_1);
  return this.o7_1.n(this.p7_1 + index | 0);
};
protoOf(SubList_0).m = function () {
  return this.q7_1;
};
protoOf(SubList_0).y = function (fromIndex, toIndex) {
  Companion_instance_4.r1(fromIndex, toIndex, this.q7_1);
  return new SubList_0(this.o7_1, this.p7_1 + fromIndex | 0, this.p7_1 + toIndex | 0);
};
function IteratorImpl_0($outer) {
  this.s7_1 = $outer;
  this.r7_1 = 0;
}
protoOf(IteratorImpl_0).k = function () {
  return this.r7_1 < this.s7_1.m();
};
protoOf(IteratorImpl_0).l = function () {
  if (!this.k())
    throw NoSuchElementException_init_$Create$();
  var _unary__edvuaz = this.r7_1;
  this.r7_1 = _unary__edvuaz + 1 | 0;
  return this.s7_1.n(_unary__edvuaz);
};
function ListIteratorImpl_0($outer, index) {
  this.v7_1 = $outer;
  IteratorImpl_0.call(this, $outer);
  Companion_instance_4.c2(index, this.v7_1.m());
  this.r7_1 = index;
}
function Companion_4() {
  this.q1_1 = 2147483639;
}
protoOf(Companion_4).j2 = function (index, size) {
  if (index < 0 || index >= size) {
    throw IndexOutOfBoundsException_init_$Create$_0('index: ' + index + ', size: ' + size);
  }
};
protoOf(Companion_4).c2 = function (index, size) {
  if (index < 0 || index > size) {
    throw IndexOutOfBoundsException_init_$Create$_0('index: ' + index + ', size: ' + size);
  }
};
protoOf(Companion_4).r1 = function (fromIndex, toIndex, size) {
  if (fromIndex < 0 || toIndex > size) {
    throw IndexOutOfBoundsException_init_$Create$_0('fromIndex: ' + fromIndex + ', toIndex: ' + toIndex + ', size: ' + size);
  }
  if (fromIndex > toIndex) {
    throw IllegalArgumentException_init_$Create$_0('fromIndex: ' + fromIndex + ' > toIndex: ' + toIndex);
  }
};
protoOf(Companion_4).c6 = function (startIndex, endIndex, size) {
  if (startIndex < 0 || endIndex > size) {
    throw IndexOutOfBoundsException_init_$Create$_0('startIndex: ' + startIndex + ', endIndex: ' + endIndex + ', size: ' + size);
  }
  if (startIndex > endIndex) {
    throw IllegalArgumentException_init_$Create$_0('startIndex: ' + startIndex + ' > endIndex: ' + endIndex);
  }
};
protoOf(Companion_4).k4 = function (oldCapacity, minCapacity) {
  var newCapacity = oldCapacity + (oldCapacity >> 1) | 0;
  if ((newCapacity - minCapacity | 0) < 0)
    newCapacity = minCapacity;
  if ((newCapacity - 2147483639 | 0) > 0)
    newCapacity = minCapacity > 2147483639 ? 2147483647 : 2147483639;
  return newCapacity;
};
protoOf(Companion_4).l2 = function (c) {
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
protoOf(Companion_4).k2 = function (c, other) {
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
protoOf(AbstractList).y = function (fromIndex, toIndex) {
  return new SubList_0(this, fromIndex, toIndex);
};
protoOf(AbstractList).equals = function (other) {
  if (other === this)
    return true;
  if (!(!(other == null) ? isInterface(other, KtList) : false))
    return false;
  return Companion_instance_4.k2(this, other);
};
protoOf(AbstractList).hashCode = function () {
  return Companion_instance_4.l2(this);
};
function AbstractMap$keys$1$iterator$1($entryIterator) {
  this.w7_1 = $entryIterator;
}
protoOf(AbstractMap$keys$1$iterator$1).k = function () {
  return this.w7_1.k();
};
protoOf(AbstractMap$keys$1$iterator$1).l = function () {
  return this.w7_1.l().z();
};
function toString_2($this, entry) {
  return toString_3($this, entry.z()) + '=' + toString_3($this, entry.a1());
}
function toString_3($this, o) {
  return o === $this ? '(this Map)' : toString_0(o);
}
function implFindEntry($this, key) {
  var tmp0 = $this.e1();
  var tmp$ret$0;
  $l$block: {
    // Inline function 'kotlin.collections.firstOrNull' call
    var _iterator__ex2g4s = tmp0.j();
    while (_iterator__ex2g4s.k()) {
      var element = _iterator__ex2g4s.l();
      if (equals(element.z(), key)) {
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
function AbstractMap$keys$1(this$0) {
  this.x7_1 = this$0;
  AbstractSet.call(this);
}
protoOf(AbstractMap$keys$1).h3 = function (element) {
  return this.x7_1.b1(element);
};
protoOf(AbstractMap$keys$1).p = function (element) {
  if (!true)
    return false;
  return this.h3(element);
};
protoOf(AbstractMap$keys$1).j = function () {
  var entryIterator = this.x7_1.e1().j();
  return new AbstractMap$keys$1$iterator$1(entryIterator);
};
protoOf(AbstractMap$keys$1).m = function () {
  return this.x7_1.m();
};
function AbstractMap$toString$lambda(this$0) {
  return function (it) {
    return toString_2(this$0, it);
  };
}
function AbstractMap() {
  this.s2_1 = null;
  this.t2_1 = null;
}
protoOf(AbstractMap).b1 = function (key) {
  return !(implFindEntry(this, key) == null);
};
protoOf(AbstractMap).u2 = function (entry) {
  if (!(!(entry == null) ? isInterface(entry, Entry) : false))
    return false;
  var key = entry.z();
  var value = entry.a1();
  // Inline function 'kotlin.collections.get' call
  var ourValue = (isInterface(this, KtMap) ? this : THROW_CCE()).c1(key);
  if (!equals(value, ourValue)) {
    return false;
  }
  var tmp;
  if (ourValue == null) {
    // Inline function 'kotlin.collections.containsKey' call
    tmp = !(isInterface(this, KtMap) ? this : THROW_CCE()).b1(key);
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
  var tmp0 = other.e1();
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
      if (!this.u2(element)) {
        tmp$ret$0 = false;
        break $l$block_0;
      }
    }
    tmp$ret$0 = true;
  }
  return tmp$ret$0;
};
protoOf(AbstractMap).c1 = function (key) {
  var tmp0_safe_receiver = implFindEntry(this, key);
  return tmp0_safe_receiver == null ? null : tmp0_safe_receiver.a1();
};
protoOf(AbstractMap).hashCode = function () {
  return hashCode_0(this.e1());
};
protoOf(AbstractMap).m = function () {
  return this.e1().m();
};
protoOf(AbstractMap).d1 = function () {
  if (this.s2_1 == null) {
    var tmp = this;
    tmp.s2_1 = new AbstractMap$keys$1(this);
  }
  return ensureNotNull(this.s2_1);
};
protoOf(AbstractMap).toString = function () {
  var tmp = this.e1();
  return joinToString_0(tmp, ', ', '{', '}', VOID, VOID, AbstractMap$toString$lambda(this));
};
function Companion_6() {
}
protoOf(Companion_6).w2 = function (c) {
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
protoOf(Companion_6).v2 = function (c, other) {
  if (!(c.m() === other.m()))
    return false;
  return c.x(other);
};
var Companion_instance_6;
function Companion_getInstance_6() {
  return Companion_instance_6;
}
function AbstractSet() {
  AbstractCollection.call(this);
}
protoOf(AbstractSet).equals = function (other) {
  if (other === this)
    return true;
  if (!(!(other == null) ? isInterface(other, KtSet) : false))
    return false;
  return Companion_instance_6.v2(this, other);
};
protoOf(AbstractSet).hashCode = function () {
  return Companion_instance_6.w2(this);
};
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
  this.y7_1 = new Long(-1478467534, -1720727600);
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
protoOf(EmptyList).z7 = function (element) {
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
  return this.z7(tmp);
};
protoOf(EmptyList).n = function (index) {
  throw IndexOutOfBoundsException_init_$Create$_0("Empty list doesn't contain element at index " + index + '.');
};
protoOf(EmptyList).a8 = function (element) {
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
  return this.a8(tmp);
};
protoOf(EmptyList).j = function () {
  return EmptyIterator_instance;
};
protoOf(EmptyList).q = function (index) {
  if (!(index === 0))
    throw IndexOutOfBoundsException_init_$Create$_0('Index: ' + index);
  return EmptyIterator_instance;
};
protoOf(EmptyList).y = function (fromIndex, toIndex) {
  if (fromIndex === 0 && toIndex === 0)
    return this;
  throw IndexOutOfBoundsException_init_$Create$_0('fromIndex: ' + fromIndex + ', toIndex: ' + toIndex);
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
  return this.b8();
};
function TransformingSequence$iterator$1(this$0) {
  this.d8_1 = this$0;
  this.c8_1 = this$0.e8_1.j();
}
protoOf(TransformingSequence$iterator$1).l = function () {
  return this.d8_1.f8_1(this.c8_1.l());
};
protoOf(TransformingSequence$iterator$1).k = function () {
  return this.c8_1.k();
};
function TransformingSequence(sequence, transformer) {
  this.e8_1 = sequence;
  this.f8_1 = transformer;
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
  this.g8_1 = new Long(1993859828, 793161749);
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
protoOf(EmptySet).z7 = function (element) {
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
  return this.z7(tmp);
};
protoOf(EmptySet).h8 = function (elements) {
  return elements.o();
};
protoOf(EmptySet).x = function (elements) {
  return this.h8(elements);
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
protoOf(NaturalOrderComparator).i8 = function (a, b) {
  return compareTo(a, b);
};
protoOf(NaturalOrderComparator).compare = function (a, b) {
  var tmp = (!(a == null) ? isComparable(a) : false) ? a : THROW_CCE();
  return this.i8(tmp, (!(b == null) ? isComparable(b) : false) ? b : THROW_CCE());
};
var NaturalOrderComparator_instance;
function NaturalOrderComparator_getInstance() {
  return NaturalOrderComparator_instance;
}
function EnumEntriesList(entries) {
  AbstractList.call(this);
  this.j8_1 = entries;
}
protoOf(EnumEntriesList).m = function () {
  return this.j8_1.length;
};
protoOf(EnumEntriesList).n = function (index) {
  Companion_instance_4.j2(index, this.j8_1.length);
  return this.j8_1[index];
};
protoOf(EnumEntriesList).k8 = function (element) {
  if (element === null)
    return false;
  var target = getOrNull(this.j8_1, element.g1_1);
  return target === element;
};
protoOf(EnumEntriesList).p = function (element) {
  if (!(element instanceof Enum))
    return false;
  return this.k8(element instanceof Enum ? element : THROW_CCE());
};
protoOf(EnumEntriesList).l8 = function (element) {
  if (element === null)
    return -1;
  var ordinal = element.g1_1;
  var target = getOrNull(this.j8_1, ordinal);
  return target === element ? ordinal : -1;
};
protoOf(EnumEntriesList).s = function (element) {
  if (!(element instanceof Enum))
    return -1;
  return this.l8(element instanceof Enum ? element : THROW_CCE());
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
  this.m8_1 = defaultPlatformRandom();
}
protoOf(Default).n8 = function (bitCount) {
  return this.m8_1.n8(bitCount);
};
protoOf(Default).b8 = function () {
  return this.m8_1.b8();
};
protoOf(Default).o8 = function () {
  return this.m8_1.o8();
};
protoOf(Default).p8 = function (until) {
  return this.m8_1.p8(until);
};
protoOf(Default).q8 = function (from, until) {
  return this.m8_1.q8(from, until);
};
protoOf(Default).r8 = function () {
  return this.m8_1.r8();
};
protoOf(Default).s8 = function () {
  return this.m8_1.s8();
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
protoOf(Random).b8 = function () {
  return this.n8(32);
};
protoOf(Random).o8 = function () {
  var tmp0 = shiftLeft(fromInt(this.b8()), 32);
  // Inline function 'kotlin.Long.plus' call
  var other = this.b8();
  return add(tmp0, fromInt(other));
};
protoOf(Random).p8 = function (until) {
  return this.q8(new Long(0, 0), until);
};
protoOf(Random).q8 = function (from, until) {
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
        tmp = bitwiseAnd(fromInt(this.n8(bitCount)), new Long(-1, 0));
      } else if (nHigh === 1) {
        tmp = bitwiseAnd(fromInt(this.b8()), new Long(-1, 0));
      } else {
        var bitCount_0 = fastLog2(nHigh);
        tmp = add(shiftLeft(fromInt(this.n8(bitCount_0)), 32), bitwiseAnd(fromInt(this.b8()), new Long(-1, 0)));
      }
      rnd = tmp;
    } else {
      var v;
      $l$1: do {
        $l$0: do {
          var bits = shiftRightUnsigned(this.o8(), 1);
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
      var rnd_0 = this.o8();
      if (compare(from, rnd_0) <= 0 ? compare(rnd_0, until) < 0 : false)
        return rnd_0;
    }
  }
};
protoOf(Random).r8 = function () {
  return !(this.n8(1) === 0);
};
protoOf(Random).s8 = function () {
  return doubleFromParts(this.n8(26), this.n8(27));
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
  if (!!(($this.t8_1 | $this.u8_1 | $this.v8_1 | $this.w8_1 | $this.x8_1) === 0)) {
    var message = 'Initial state must have at least one non-zero element.';
    throw IllegalArgumentException_init_$Create$_0(toString_1(message));
  }
}
function Companion_7() {
  Companion_instance_7 = this;
  this.z8_1 = new Long(0, 0);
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
  this.t8_1 = x;
  this.u8_1 = y;
  this.v8_1 = z;
  this.w8_1 = w;
  this.x8_1 = v;
  this.y8_1 = addend;
  checkInvariants(this);
  // Inline function 'kotlin.repeat' call
  var inductionVariable = 0;
  if (inductionVariable < 64)
    do {
      var index = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      this.b8();
    }
     while (inductionVariable < 64);
}
protoOf(XorWowRandom).b8 = function () {
  var t = this.t8_1;
  t = t ^ (t >>> 2 | 0);
  this.t8_1 = this.u8_1;
  this.u8_1 = this.v8_1;
  this.v8_1 = this.w8_1;
  var v0 = this.x8_1;
  this.w8_1 = v0;
  t = t ^ t << 1 ^ v0 ^ v0 << 4;
  this.x8_1 = t;
  this.y8_1 = this.y8_1 + 362437 | 0;
  return t + this.y8_1 | 0;
};
protoOf(XorWowRandom).n8 = function (bitCount) {
  return takeUpperBits(this.b8(), bitCount);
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
protoOf(IntRange).t6 = function () {
  return this.a9_1;
};
protoOf(IntRange).u6 = function () {
  return this.b9_1;
};
protoOf(IntRange).d9 = function () {
  if (this.b9_1 === 2147483647) {
    // Inline function 'kotlin.error' call
    var message = 'Cannot return the exclusive upper bound of a range that includes MAX_VALUE.';
    throw IllegalStateException_init_$Create$_0(toString_1(message));
  }
  return this.b9_1 + 1 | 0;
};
protoOf(IntRange).e9 = function (value) {
  return this.a9_1 <= value && value <= this.b9_1;
};
protoOf(IntRange).f9 = function (value) {
  return this.e9(typeof value === 'number' ? value : THROW_CCE());
};
protoOf(IntRange).o = function () {
  return this.a9_1 > this.b9_1;
};
protoOf(IntRange).equals = function (other) {
  var tmp;
  if (other instanceof IntRange) {
    tmp = this.o() && other.o() || (this.a9_1 === other.a9_1 && this.b9_1 === other.b9_1);
  } else {
    tmp = false;
  }
  return tmp;
};
protoOf(IntRange).hashCode = function () {
  return this.o() ? -1 : imul_0(31, this.a9_1) + this.b9_1 | 0;
};
protoOf(IntRange).toString = function () {
  return '' + this.a9_1 + '..' + this.b9_1;
};
function IntProgressionIterator(first, last, step) {
  IntIterator.call(this);
  this.g9_1 = step;
  this.h9_1 = last;
  this.i9_1 = this.g9_1 > 0 ? first <= last : first >= last;
  this.j9_1 = this.i9_1 ? first : this.h9_1;
}
protoOf(IntProgressionIterator).k = function () {
  return this.i9_1;
};
protoOf(IntProgressionIterator).b8 = function () {
  var value = this.j9_1;
  if (value === this.h9_1) {
    if (!this.i9_1)
      throw NoSuchElementException_init_$Create$();
    this.i9_1 = false;
  } else {
    this.j9_1 = this.j9_1 + this.g9_1 | 0;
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
  this.a9_1 = start;
  this.b9_1 = getProgressionLastElement(start, endInclusive, step);
  this.c9_1 = step;
}
protoOf(IntProgression).j = function () {
  return new IntProgressionIterator(this.a9_1, this.b9_1, this.c9_1);
};
protoOf(IntProgression).o = function () {
  return this.c9_1 > 0 ? this.a9_1 > this.b9_1 : this.a9_1 < this.b9_1;
};
protoOf(IntProgression).equals = function (other) {
  var tmp;
  if (other instanceof IntProgression) {
    tmp = this.o() && other.o() || (this.a9_1 === other.a9_1 && this.b9_1 === other.b9_1 && this.c9_1 === other.c9_1);
  } else {
    tmp = false;
  }
  return tmp;
};
protoOf(IntProgression).hashCode = function () {
  return this.o() ? -1 : imul_0(31, imul_0(31, this.a9_1) + this.b9_1 | 0) + this.c9_1 | 0;
};
protoOf(IntProgression).toString = function () {
  return this.c9_1 > 0 ? '' + this.a9_1 + '..' + this.b9_1 + ' step ' + this.c9_1 : '' + this.a9_1 + ' downTo ' + this.b9_1 + ' step ' + (-this.c9_1 | 0);
};
function OpenEndRange() {
}
function rangeUntil(_this__u8e3s4, that) {
  return new OpenEndFloatRange(_this__u8e3s4, that);
}
function OpenEndFloatRange(start, endExclusive) {
  this.k9_1 = start;
  this.l9_1 = endExclusive;
}
protoOf(OpenEndFloatRange).t6 = function () {
  return this.k9_1;
};
protoOf(OpenEndFloatRange).d9 = function () {
  return this.l9_1;
};
protoOf(OpenEndFloatRange).m9 = function (value) {
  return value >= this.k9_1 && value < this.l9_1;
};
protoOf(OpenEndFloatRange).f9 = function (value) {
  return this.m9(typeof value === 'number' ? value : THROW_CCE());
};
protoOf(OpenEndFloatRange).o = function () {
  return !(this.k9_1 < this.l9_1);
};
protoOf(OpenEndFloatRange).equals = function (other) {
  var tmp;
  if (other instanceof OpenEndFloatRange) {
    tmp = this.o() && other.o() || (this.k9_1 === other.k9_1 && this.l9_1 === other.l9_1);
  } else {
    tmp = false;
  }
  return tmp;
};
protoOf(OpenEndFloatRange).hashCode = function () {
  return this.o() ? -1 : imul_0(31, getNumberHashCode(this.k9_1)) + getNumberHashCode(this.l9_1) | 0;
};
protoOf(OpenEndFloatRange).toString = function () {
  return '' + this.k9_1 + '..<' + this.l9_1;
};
function appendElement(_this__u8e3s4, element, transform) {
  if (!(transform == null))
    _this__u8e3s4.e(transform(element));
  else {
    if (element == null ? true : isCharSequence(element))
      _this__u8e3s4.e(element);
    else {
      if (element instanceof Char)
        _this__u8e3s4.i5(element.n9_1);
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
    tmp = indexOf_2(_this__u8e3s4, other, VOID, ignoreCase) >= 0;
  } else {
    tmp = indexOf_3(_this__u8e3s4, other, 0, charSequenceLength(_this__u8e3s4), ignoreCase) >= 0;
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
    var tmp$ret$2 = substring_1(_this__u8e3s4, item);
    destination.i(tmp$ret$2);
  }
  return destination;
}
function substringBefore(_this__u8e3s4, delimiter, missingDelimiterValue) {
  missingDelimiterValue = missingDelimiterValue === VOID ? _this__u8e3s4 : missingDelimiterValue;
  var index = indexOf_1(_this__u8e3s4, delimiter);
  return index === -1 ? missingDelimiterValue : substring(_this__u8e3s4, 0, index);
}
function indexOf_1(_this__u8e3s4, char, startIndex, ignoreCase) {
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
function substringBeforeLast(_this__u8e3s4, delimiter, missingDelimiterValue) {
  missingDelimiterValue = missingDelimiterValue === VOID ? _this__u8e3s4 : missingDelimiterValue;
  var index = lastIndexOf(_this__u8e3s4, delimiter);
  return index === -1 ? missingDelimiterValue : substring(_this__u8e3s4, 0, index);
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
function indexOf_2(_this__u8e3s4, string, startIndex, ignoreCase) {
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
    tmp = indexOf_3(_this__u8e3s4, string, startIndex, charSequenceLength(_this__u8e3s4), ignoreCase);
  } else {
    // Inline function 'kotlin.text.nativeIndexOf' call
    // Inline function 'kotlin.js.asDynamic' call
    tmp = _this__u8e3s4.indexOf(string, startIndex);
  }
  return tmp;
}
function indexOf_3(_this__u8e3s4, other, startIndex, endIndex, ignoreCase, last) {
  last = last === VOID ? false : last;
  var indices = !last ? numberRangeToNumber(coerceAtLeast(startIndex, 0), coerceAtMost(endIndex, charSequenceLength(_this__u8e3s4))) : downTo(coerceAtMost(startIndex, get_lastIndex_5(_this__u8e3s4)), coerceAtLeast(endIndex, 0));
  var tmp;
  if (typeof _this__u8e3s4 === 'string') {
    tmp = typeof other === 'string';
  } else {
    tmp = false;
  }
  if (tmp) {
    var inductionVariable = indices.a9_1;
    var last_0 = indices.b9_1;
    var step = indices.c9_1;
    if (step > 0 && inductionVariable <= last_0 || (step < 0 && last_0 <= inductionVariable))
      do {
        var index = inductionVariable;
        inductionVariable = inductionVariable + step | 0;
        if (regionMatches(other, 0, _this__u8e3s4, index, other.length, ignoreCase))
          return index;
      }
       while (!(index === last_0));
  } else {
    var inductionVariable_0 = indices.a9_1;
    var last_1 = indices.b9_1;
    var step_0 = indices.c9_1;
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
  var nextIndex = indexOf_2(_this__u8e3s4, delimiter, currentOffset, ignoreCase);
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
    nextIndex = indexOf_2(_this__u8e3s4, delimiter, currentOffset, ignoreCase);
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
function substring_1(_this__u8e3s4, range) {
  return toString_1(charSequenceSubSequence(_this__u8e3s4, range.t6(), range.u6() + 1 | 0));
}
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
function lastIndexOf(_this__u8e3s4, char, startIndex, ignoreCase) {
  startIndex = startIndex === VOID ? get_lastIndex_5(_this__u8e3s4) : startIndex;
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
    tmp = lastIndexOfAny(_this__u8e3s4, tmp$ret$0, startIndex, ignoreCase);
  } else {
    // Inline function 'kotlin.text.nativeLastIndexOf' call
    // Inline function 'kotlin.text.nativeLastIndexOf' call
    var str = toString(char);
    // Inline function 'kotlin.js.asDynamic' call
    tmp = _this__u8e3s4.lastIndexOf(str, startIndex);
  }
  return tmp;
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
      sb.i5(padChar);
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
  if ($this.q9_1 < 0) {
    $this.o9_1 = 0;
    $this.r9_1 = null;
  } else {
    var tmp;
    var tmp_0;
    if ($this.t9_1.w9_1 > 0) {
      $this.s9_1 = $this.s9_1 + 1 | 0;
      tmp_0 = $this.s9_1 >= $this.t9_1.w9_1;
    } else {
      tmp_0 = false;
    }
    if (tmp_0) {
      tmp = true;
    } else {
      tmp = $this.q9_1 > charSequenceLength($this.t9_1.u9_1);
    }
    if (tmp) {
      $this.r9_1 = numberRangeToNumber($this.p9_1, get_lastIndex_5($this.t9_1.u9_1));
      $this.q9_1 = -1;
    } else {
      var match = $this.t9_1.x9_1($this.t9_1.u9_1, $this.q9_1);
      if (match == null) {
        $this.r9_1 = numberRangeToNumber($this.p9_1, get_lastIndex_5($this.t9_1.u9_1));
        $this.q9_1 = -1;
      } else {
        var index = match.aa();
        var length = match.ba();
        $this.r9_1 = until($this.p9_1, index);
        $this.p9_1 = index + length | 0;
        $this.q9_1 = $this.p9_1 + (length === 0 ? 1 : 0) | 0;
      }
    }
    $this.o9_1 = 1;
  }
}
function DelimitedRangesSequence$iterator$1(this$0) {
  this.t9_1 = this$0;
  this.o9_1 = -1;
  this.p9_1 = coerceIn_1(this$0.v9_1, 0, charSequenceLength(this$0.u9_1));
  this.q9_1 = this.p9_1;
  this.r9_1 = null;
  this.s9_1 = 0;
}
protoOf(DelimitedRangesSequence$iterator$1).l = function () {
  if (this.o9_1 === -1) {
    calcNext(this);
  }
  if (this.o9_1 === 0)
    throw NoSuchElementException_init_$Create$();
  var tmp = this.r9_1;
  var result = tmp instanceof IntRange ? tmp : THROW_CCE();
  this.r9_1 = null;
  this.o9_1 = -1;
  return result;
};
protoOf(DelimitedRangesSequence$iterator$1).k = function () {
  if (this.o9_1 === -1) {
    calcNext(this);
  }
  return this.o9_1 === 1;
};
function DelimitedRangesSequence(input, startIndex, limit, getNextMatch) {
  this.u9_1 = input;
  this.v9_1 = startIndex;
  this.w9_1 = limit;
  this.x9_1 = getNextMatch;
}
protoOf(DelimitedRangesSequence).j = function () {
  return new DelimitedRangesSequence$iterator$1(this);
};
function lastIndexOfAny(_this__u8e3s4, chars, startIndex, ignoreCase) {
  startIndex = startIndex === VOID ? get_lastIndex_5(_this__u8e3s4) : startIndex;
  ignoreCase = ignoreCase === VOID ? false : ignoreCase;
  var tmp;
  if (!ignoreCase && chars.length === 1) {
    tmp = typeof _this__u8e3s4 === 'string';
  } else {
    tmp = false;
  }
  if (tmp) {
    var char = single(chars);
    // Inline function 'kotlin.text.nativeLastIndexOf' call
    // Inline function 'kotlin.text.nativeLastIndexOf' call
    var str = toString(char);
    // Inline function 'kotlin.js.asDynamic' call
    return _this__u8e3s4.lastIndexOf(str, startIndex);
  }
  var inductionVariable = coerceAtMost(startIndex, get_lastIndex_5(_this__u8e3s4));
  if (0 <= inductionVariable)
    do {
      var index = inductionVariable;
      inductionVariable = inductionVariable + -1 | 0;
      var charAtIndex = charSequenceGet(_this__u8e3s4, index);
      var tmp$ret$3;
      $l$block: {
        // Inline function 'kotlin.collections.any' call
        var inductionVariable_0 = 0;
        var last = chars.length;
        while (inductionVariable_0 < last) {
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
     while (0 <= inductionVariable);
  return -1;
}
function contains_2(_this__u8e3s4, char, ignoreCase) {
  ignoreCase = ignoreCase === VOID ? false : ignoreCase;
  return indexOf_1(_this__u8e3s4, char, VOID, ignoreCase) >= 0;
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
  this.y9_1 = first;
  this.z9_1 = second;
}
protoOf(Pair).toString = function () {
  return '(' + toString_0(this.y9_1) + ', ' + toString_0(this.z9_1) + ')';
};
protoOf(Pair).aa = function () {
  return this.y9_1;
};
protoOf(Pair).ba = function () {
  return this.z9_1;
};
protoOf(Pair).hashCode = function () {
  var result = this.y9_1 == null ? 0 : hashCode_0(this.y9_1);
  result = imul_0(result, 31) + (this.z9_1 == null ? 0 : hashCode_0(this.z9_1)) | 0;
  return result;
};
protoOf(Pair).equals = function (other) {
  if (this === other)
    return true;
  if (!(other instanceof Pair))
    return false;
  if (!equals(this.y9_1, other.y9_1))
    return false;
  if (!equals(this.z9_1, other.z9_1))
    return false;
  return true;
};
function to(_this__u8e3s4, that) {
  return new Pair(_this__u8e3s4, that);
}
function Triple(first, second, third) {
  this.ca_1 = first;
  this.da_1 = second;
  this.ea_1 = third;
}
protoOf(Triple).toString = function () {
  return '(' + toString_0(this.ca_1) + ', ' + toString_0(this.da_1) + ', ' + toString_0(this.ea_1) + ')';
};
protoOf(Triple).aa = function () {
  return this.ca_1;
};
protoOf(Triple).ba = function () {
  return this.da_1;
};
protoOf(Triple).fa = function () {
  return this.ea_1;
};
protoOf(Triple).hashCode = function () {
  var result = this.ca_1 == null ? 0 : hashCode_0(this.ca_1);
  result = imul_0(result, 31) + (this.da_1 == null ? 0 : hashCode_0(this.da_1)) | 0;
  result = imul_0(result, 31) + (this.ea_1 == null ? 0 : hashCode_0(this.ea_1)) | 0;
  return result;
};
protoOf(Triple).equals = function (other) {
  if (this === other)
    return true;
  if (!(other instanceof Triple))
    return false;
  if (!equals(this.ca_1, other.ca_1))
    return false;
  if (!equals(this.da_1, other.da_1))
    return false;
  if (!equals(this.ea_1, other.ea_1))
    return false;
  return true;
};
function BuildUpModel() {
  BuildUpModel_instance = this;
  this.ga_1 = listOf_0(['posSub', 'posFull', 'jump', 'airRise', 'presRise', 'noiseRise', 'centRise', 'snareRatio', 'subDelta', 'airPos', 'presPos', 'level', 'posSub_d2', 'posFull_d2', 'jump_d2', 'airRise_d2', 'presRise_d2', 'noiseRise_d2', 'centRise_d2', 'snareRatio_d2', 'subDelta_d2', 'airPos_d2', 'presPos_d2', 'level_d2', 'posSub_d4', 'posFull_d4', 'jump_d4', 'airRise_d4', 'presRise_d4', 'noiseRise_d4', 'centRise_d4', 'snareRatio_d4', 'subDelta_d4', 'airPos_d4', 'presPos_d4', 'level_d4', 'posSub_d8', 'posFull_d8', 'jump_d8', 'airRise_d8', 'presRise_d8', 'noiseRise_d8', 'centRise_d8', 'snareRatio_d8', 'subDelta_d8', 'airPos_d8', 'presPos_d8', 'level_d8']);
  var tmp = this;
  // Inline function 'kotlin.floatArrayOf' call
  tmp.ha_1 = new Float32Array([0.604989, 0.369052, -0.02255, 0.003546, 0.001263, -0.007736, -0.004343, 0.452479, -0.002574, 0.514553, 0.625993, 0.518606, -0.003532, -0.002178, -0.001745, -0.001503, -0.002013, -7.04E-4, -5.58E-4, -0.002329, 3.96E-4, 6.61E-4, 7.94E-4, -6.78E-4, -0.006615, -0.004224, -0.002577, -0.002605, -0.003841, -0.001394, -2.47E-4, -0.005382, 0.002192, 0.00123, 0.001718, -0.001286, -0.016774, -0.011043, -0.004556, -0.005963, -0.00815, -0.004558, -0.001358, -0.011245, 0.004781, 0.001807, 0.003624, -0.002904]);
  var tmp_0 = this;
  // Inline function 'kotlin.floatArrayOf' call
  tmp_0.ia_1 = new Float32Array([0.394031, 0.357661, 0.302211, 0.36988, 0.258595, 0.27917, 0.300725, 0.617616, 0.335287, 0.385349, 0.378248, 0.192611, 0.319914, 0.292111, 0.392444, 0.516163, 0.347128, 0.329272, 0.37019, 0.659531, 0.425802, 0.346967, 0.253352, 0.140057, 0.402007, 0.35692, 0.470245, 0.596473, 0.396527, 0.413966, 0.479737, 0.888308, 0.518502, 0.396295, 0.29835, 0.159635, 0.485649, 0.421951, 0.445867, 0.520429, 0.375824, 0.397813, 0.435999, 0.805177, 0.498481, 0.428594, 0.356629, 0.185601]);
  var tmp_1 = this;
  // Inline function 'kotlin.floatArrayOf' call
  tmp_1.ja_1 = new Float32Array([-0.826653, 0.008891, -0.060809, -0.085557, -0.157477, 0.070622, 0.072187, -0.019927, -0.006541, 0.304405, 0.964466, 0.004674, 0.14275, 0.058845, 0.039833, 0.017909, 0.093826, 0.013872, -0.078482, 0.040577, 0.019899, -0.092206, -0.059928, 0.04055, 0.094969, 0.053813, -0.011901, 0.023786, -0.033167, -0.024431, -0.114357, -0.021872, -0.013206, -0.045642, -0.15108, 0.049685, 0.085348, 0.057163, -0.1171, -0.019614, -0.137129, 0.045559, -0.056692, 0.179557, 0.043623, -0.00339, -0.183923, 0.18365]);
  this.ka_1 = -0.656804;
}
protoOf(BuildUpModel).la = function (x, i) {
  return this.ja_1[i] * (x[i] - this.ha_1[i]) / this.ia_1[i];
};
protoOf(BuildUpModel).ma = function () {
  return -0.656804;
};
protoOf(BuildUpModel).m = function () {
  return this.ja_1.length;
};
protoOf(BuildUpModel).na = function (i) {
  return this.ja_1[i];
};
protoOf(BuildUpModel).oa = function (i) {
  return this.ha_1[i];
};
protoOf(BuildUpModel).pa = function (i) {
  return this.ia_1[i];
};
protoOf(BuildUpModel).qa = function (x) {
  var z = -0.656804;
  var inductionVariable = 0;
  var last = this.ja_1.length - 1 | 0;
  if (inductionVariable <= last)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      z = z + this.ja_1[i] * (x[i] - this.ha_1[i]) / this.ia_1[i];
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
  $this.ra_1 = next;
  $this.sa_1 = now;
}
function Companion_10() {
  Companion_instance_10 = this;
  this.ya_1 = new Long(1200, 0);
}
protoOf(Companion_10).za = function (t) {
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
  firstWaitMs = firstWaitMs === VOID ? Default_getInstance().q8(new Long(30000, 0), new Long(45000, 0)) : firstWaitMs;
  this.ra_1 = Phase_HIDDEN_getInstance();
  this.sa_1 = new Long(0, 0);
  this.ta_1 = new Long(0, 0);
  this.ua_1 = new Long(0, 0);
  this.va_1 = firstWaitMs;
  this.wa_1 = new Long(8000, 0);
  this.xa_1 = 1;
}
protoOf(DancerDirector).ab = function (now, playing, heavy) {
  var dt = equalsLong(this.ta_1, new Long(0, 0)) ? new Long(0, 0) : coerceIn(subtract(now, this.ta_1), new Long(0, 0), new Long(500, 0));
  this.ta_1 = now;
  switch (this.ra_1.g1_1) {
    case 0:
      if (playing)
        this.ua_1 = add(this.ua_1, dt);
      var dropShortcut = heavy > 0.6 && compare(this.ua_1, new Long(20000, 0)) > 0;
      if (playing && (compare(this.ua_1, this.va_1) >= 0 || dropShortcut)) {
        this.xa_1 = Default_getInstance().r8() ? 1 : -1;
        start_0(this, Phase_ENTER_getInstance(), now);
      }

      break;
    case 1:
      if (compare(subtract(now, this.sa_1), new Long(1200, 0)) >= 0) {
        start_0(this, Phase_DANCE_getInstance(), now);
      }

      break;
    case 2:
      if (!playing || compare(subtract(now, this.sa_1), this.wa_1) >= 0) {
        start_0(this, Phase_EXIT_getInstance(), now);
      }

      break;
    case 3:
      if (compare(subtract(now, this.sa_1), new Long(1200, 0)) >= 0) {
        this.ua_1 = new Long(0, 0);
        this.va_1 = add(new Long(60000, 0), Default_getInstance().p8(new Long(60000, 0)));
        start_0(this, Phase_HIDDEN_getInstance(), now);
      }

      break;
    default:
      noWhenBranchMatchedException();
      break;
  }
  var p = coerceIn_0(toNumber(subtract(now, this.sa_1)) / toNumber(new Long(1200, 0)), 0.0, 1.0);
  var tmp;
  switch (this.ra_1.g1_1) {
    case 0:
      tmp = 0.0;
      break;
    case 1:
      tmp = Companion_getInstance_10().za(p);
      break;
    case 2:
      tmp = 1.0;
      break;
    case 3:
      tmp = 1.0 - Companion_getInstance_10().za(p);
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
  $this.hb_1 = sampleRate;
  $this.ib_1 = size;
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
      $this.db_1[i] = hz / binHz;
      // Inline function 'kotlin.math.ceil' call
      var x_0 = hz / halfWidth / binHz;
      var tmp$ret$1 = Math.ceil(x_0);
      // Inline function 'kotlin.math.max' call
      var b = numberToInt(tmp$ret$1);
      var tmp$ret$2 = Math.max(1, b);
      $this.eb_1[i] = tmp$ret$2;
      // Inline function 'kotlin.math.floor' call
      var x_1 = hz * halfWidth / binHz;
      var tmp$ret$3 = Math.floor(x_1);
      // Inline function 'kotlin.math.min' call
      var b_0 = numberToInt(tmp$ret$3);
      var tmp$ret$4 = Math.min(lastBin, b_0);
      $this.fb_1[i] = tmp$ret$4;
      $this.gb_1[i] = hz < sampleRate / 2.0;
    }
     while (inductionVariable < 96);
}
function DisplaySpectrum() {
  this.bb_1 = new Float32Array(96);
  this.cb_1 = 0;
  this.db_1 = new Float32Array(96);
  this.eb_1 = new Int32Array(96);
  this.fb_1 = new Int32Array(96);
  this.gb_1 = booleanArray(96);
  this.hb_1 = 0;
  this.ib_1 = 0;
}
protoOf(DisplaySpectrum).jb = function () {
  fill_0(this.bb_1, 0.0);
  this.cb_1 = this.cb_1 + 1 | 0;
};
protoOf(DisplaySpectrum).kb = function (fft, sampleRate) {
  if (sampleRate <= 0 || fft.length < 4)
    return Unit_instance;
  if (!(sampleRate === this.hb_1) || !(fft.length === this.ib_1)) {
    layout(this, sampleRate, fft.length);
  }
  var lastBin = (fft.length / 2 | 0) - 1 | 0;
  var inductionVariable = 0;
  if (inductionVariable < 96)
    $l$loop: do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      if (!this.gb_1[i]) {
        this.bb_1[i] = 0.0;
        continue $l$loop;
      }
      var lower = numberToInt(this.db_1[i]);
      var fraction = this.db_1[i] - lower;
      var value = magnitude(this, fft, lower, lastBin) * (1.0 - fraction) + magnitude(this, fft, lower + 1 | 0, lastBin) * fraction;
      var inductionVariable_0 = this.eb_1[i];
      var last = this.fb_1[i];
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
      this.bb_1[i] = value;
    }
     while (inductionVariable < 96);
  this.cb_1 = this.cb_1 + 1 | 0;
};
function BeatClock() {
  this.lb_1 = -1.0;
  this.mb_1 = new Long(0, 0);
  this.nb_1 = false;
}
protoOf(BeatClock).jb = function () {
  this.lb_1 = -1.0;
  this.mb_1 = new Long(0, 0);
  this.nb_1 = false;
};
protoOf(BeatClock).ob = function (f, now, leadMs, halfTime, decayMs) {
  var beatP = f.lc_1;
  this.nb_1 = (f.mc_1 >= 3 && beatP > 0.0 && compare(f.kc_1, new Long(0, 0)) > 0 && toNumber(subtract(now, f.kc_1)) < beatP * 1.6);
  if (!this.nb_1) {
    this.lb_1 = -1.0;
    return null;
  }
  var p = halfTime ? beatP * 2.0 : beatP;
  var anchor = halfTime ? subtract(f.kc_1, multiply(numberToLong(f.jc_1 % 2 | 0), numberToLong(beatP))) : f.kc_1;
  // Inline function 'kotlin.Long.plus' call
  var since = ((toNumber(now) + leadMs - toNumber(anchor)) % p + p) % p;
  if (this.lb_1 >= 0.0 && since < this.lb_1 && toNumber(subtract(now, this.mb_1)) > p * 0.6)
    this.mb_1 = now;
  this.lb_1 = since;
  // Inline function 'kotlin.Long.div' call
  var this_0 = negate(subtract(now, this.mb_1));
  // Inline function 'kotlin.math.exp' call
  var x = toNumber(this_0) / decayMs;
  return Math.exp(x);
};
protoOf(BeatClock).uc = function (f, now, leadMs, halfTime, decayMs, $super) {
  leadMs = leadMs === VOID ? 70.0 : leadMs;
  halfTime = halfTime === VOID ? false : halfTime;
  decayMs = decayMs === VOID ? 85.0 : decayMs;
  return $super === VOID ? this.ob(f, now, leadMs, halfTime, decayMs) : $super.ob.call(this, f, now, leadMs, halfTime, decayMs);
};
function FlashBudget() {
  this.vc_1 = longArray(3);
}
protoOf(FlashBudget).wc = function (now) {
  var tmp0 = this.vc_1;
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
  var tmp0_0 = get_indices_0(this.vc_1);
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
    var minValue = this.vc_1[it];
    do {
      var e = iterator.l();
      var v = this.vc_1[e];
      if (compareTo(minValue, v) > 0) {
        minElem = e;
        minValue = v;
      }
    }
     while (iterator.k());
    tmp$ret$2 = minElem;
  }
  var oldest = tmp$ret$2;
  if (compare(subtract(now, this.vc_1[oldest]), new Long(1000, 0)) < 0)
    return false;
  this.vc_1[oldest] = now;
  return true;
};
protoOf(FlashBudget).xc = function (now) {
  // Inline function 'kotlin.collections.count' call
  var count = 0;
  var indexedObject = this.vc_1;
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
  this.ad_1 = label;
}
function PartyProfile(spike, particles, shake, strobe, density, softness) {
  density = density === VOID ? 1.0 : density;
  softness = softness === VOID ? 1.0 : softness;
  this.bd_1 = spike;
  this.cd_1 = particles;
  this.dd_1 = shake;
  this.ed_1 = strobe;
  this.fd_1 = density;
  this.gd_1 = softness;
}
protoOf(PartyProfile).toString = function () {
  return 'PartyProfile(spike=' + this.bd_1 + ', particles=' + this.cd_1 + ', shake=' + this.dd_1 + ', strobe=' + this.ed_1 + ', density=' + this.fd_1 + ', softness=' + this.gd_1 + ')';
};
protoOf(PartyProfile).hashCode = function () {
  var result = getNumberHashCode(this.bd_1);
  result = imul_0(result, 31) + getNumberHashCode(this.cd_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.dd_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.ed_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.fd_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.gd_1) | 0;
  return result;
};
protoOf(PartyProfile).equals = function (other) {
  if (this === other)
    return true;
  if (!(other instanceof PartyProfile))
    return false;
  if (!equals(this.bd_1, other.bd_1))
    return false;
  if (!equals(this.cd_1, other.cd_1))
    return false;
  if (!equals(this.dd_1, other.dd_1))
    return false;
  if (!equals(this.ed_1, other.ed_1))
    return false;
  if (!equals(this.fd_1, other.fd_1))
    return false;
  if (!equals(this.gd_1, other.gd_1))
    return false;
  return true;
};
function profile(_this__u8e3s4) {
  _init_properties_GenreDetector_kt__z0odbr();
  var tmp;
  switch (_this__u8e3s4.g1_1) {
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
  switch (_this__u8e3s4.g1_1) {
    case 0:
      tmp = f;
      break;
    case 1:
      var strong = coerceIn_0((f.pb_1 - 0.6) / 0.3, 0.0, 1.0) * coerceAtMost_0(0.5 + f.cc_1, 1.0);
      var tmp1_kick = f.qb_1 * strong;
      var tmp2_heavy = strong * strong * 0.6;
      var tmp3_bass = f.pb_1 * 0.9;
      var tmp4_grit = f.cc_1 > 0.55 && strong > 0.6 ? 1.0 : 0.0;
      tmp = f.hd(tmp3_bass, tmp1_kick, VOID, VOID, VOID, VOID, VOID, VOID, tmp2_heavy, tmp4_grit);
      break;
    case 2:
      var tmp0 = f.ac_1;
      // Inline function 'kotlin.math.max' call

      var b = f.qb_1 * 0.6;
      var tmp5_kick = Math.max(tmp0, b);
      var tmp6_heavy = coerceAtMost_0(f.ac_1 * 0.6 + f.yb_1 * 0.4, 1.0);
      var tmp0_0 = f.pb_1 * 0.7;
      // Inline function 'kotlin.math.max' call

      var b_0 = f.ac_1;
      var tmp7_bass = Math.max(tmp0_0, b_0);
      var tmp8_grit = f.ac_1 > 0.7 ? 1.0 : 0.0;
      tmp = f.hd(tmp7_bass, tmp5_kick, VOID, VOID, VOID, VOID, VOID, VOID, tmp6_heavy, tmp8_grit);
      break;
    case 3:
      var tmp0_1 = f.xb_1;
      // Inline function 'kotlin.math.max' call

      var b_1 = f.sb_1 * 0.6 * f.qb_1;
      var tmp$ret$2 = Math.max(tmp0_1, b_1);
      tmp = f.hd(VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, tmp$ret$2, f.xb_1 > 0.3 ? 1.0 : 0.0);
      break;
    case 4:
      var tmp9_kick = f.qb_1 * 0.5;
      tmp = f.hd(VOID, tmp9_kick, VOID, VOID, VOID, VOID, VOID, VOID, 0.0, 0.0);
      break;
    case 5:
    case 6:
    case 7:
      var tmp10_kick = f.qb_1 * 0.6;
      tmp = f.hd(VOID, tmp10_kick, VOID, VOID, VOID, VOID, VOID, VOID, 0.0, 0.0);
      break;
    default:
      noWhenBranchMatchedException();
      break;
  }
  return tmp;
}
function blendFrames(a, b, t) {
  _init_properties_GenreDetector_kt__z0odbr();
  return b.hd(blendFrames$l(t, a.pb_1, b.pb_1), blendFrames$l(t, a.qb_1, b.qb_1), VOID, VOID, VOID, VOID, VOID, VOID, blendFrames$l(t, a.xb_1, b.xb_1), blendFrames$l(t, a.yb_1, b.yb_1));
}
function vibeTarget(_this__u8e3s4) {
  _init_properties_GenreDetector_kt__z0odbr();
  var tmp;
  switch (_this__u8e3s4.g1_1) {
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
  return new PartyProfile(lerpF(a.bd_1, b.bd_1, t), lerpF(a.cd_1, b.cd_1, t), lerpF(a.dd_1, b.dd_1, t), lerpF(a.ed_1, b.ed_1, t), lerpF(a.fd_1, b.fd_1, t), lerpF(a.gd_1, b.gd_1, t));
}
function hardFusion(f, rockness) {
  _init_properties_GenreDetector_kt__z0odbr();
  var rock = shape(Genre_ROCK_getInstance(), f);
  var edm = shape(Genre_EDM_getInstance(), f);
  var tmp0 = f.qb_1;
  // Inline function 'kotlin.math.max' call
  var b = rock.qb_1;
  var tmp0_kick = Math.max(tmp0, b);
  var tmp0_0 = f.xb_1;
  var tmp2 = rock.xb_1;
  // Inline function 'kotlin.comparisons.maxOf' call
  var c = edm.xb_1;
  var tmp1_heavy = Math.max(tmp0_0, tmp2, c);
  var tmp0_1 = f.pb_1;
  // Inline function 'kotlin.math.max' call
  var b_0 = rock.pb_1;
  var tmp2_bass = Math.max(tmp0_1, b_0);
  var tmp0_2 = f.yb_1;
  var tmp2_0 = rock.yb_1;
  // Inline function 'kotlin.comparisons.maxOf' call
  var c_0 = edm.yb_1;
  var tmp3_grit = Math.max(tmp0_2, tmp2_0, c_0);
  return f.hd(tmp2_bass, tmp0_kick, VOID, VOID, VOID, VOID, VOID, VOID, tmp1_heavy, tmp3_grit);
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
    var scaled = fused.hd(VOID, fused.qb_1 * (0.7 + 0.3 * h), VOID, VOID, VOID, VOID, VOID, VOID, fused.xb_1 * (0.6 + 0.4 * h), fused.yb_1 * (0.8 + 0.2 * h));
    tmp = blendFrames(shape(Genre_EDM_getInstance(), f), scaled, coerceIn_0((v - 0.5) / 0.15, 0.0, 1.0));
  }
  return tmp;
}
function vibeProfile(v, rockness) {
  _init_properties_GenreDetector_kt__z0odbr();
  var hs = profile(Genre_HARDSTYLE_getInstance());
  var rk = profile(Genre_ROCK_getInstance());
  var tmp0 = hs.bd_1;
  // Inline function 'kotlin.math.max' call
  var b = rk.bd_1;
  var tmp = Math.max(tmp0, b);
  var tmp0_0 = hs.cd_1;
  // Inline function 'kotlin.math.max' call
  var b_0 = rk.cd_1;
  var tmp_0 = Math.max(tmp0_0, b_0);
  var tmp0_1 = hs.dd_1;
  // Inline function 'kotlin.math.max' call
  var b_1 = rk.dd_1;
  var tmp_1 = Math.max(tmp0_1, b_1);
  var tmp0_2 = hs.ed_1;
  // Inline function 'kotlin.math.max' call
  var b_2 = rk.ed_1;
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
  $this.ld_1 = now;
  $this.md_1 = true;
}
function updateRockness($this, f, dt) {
  var tmp;
  if ($this.me_1 || equals($this.nd_1, Genre_HARDSTYLE_getInstance()) || equals($this.od_1, Genre_RAP_getInstance()) || contains_0(get_CALM_LOCK(), $this.od_1) || equals($this.od_1, Genre_STANDARD_getInstance())) {
    tmp = 0.0;
  } else {
    var tmp_0;
    var containsArg = f.zb_1;
    if (138.0 <= containsArg ? containsArg <= 250.0 : false) {
      tmp_0 = $this.ge_1 > 2.2;
    } else {
      tmp_0 = false;
    }
    if (tmp_0) {
      tmp = 0.0;
    } else {
      var fewKicks = coerceIn_0((2.5 - $this.ge_1) / 0.8, 0.0, 1.0);
      var snares = coerceIn_0(($this.he_1 - 0.6) / 1.0, 0.0, 1.0);
      var lowSub = 1.0 - 0.5 * coerceIn_0(($this.fe_1 - 0.5) / 0.15, 0.0, 1.0);
      var sound = fewKicks * (0.4 + 0.6 * snares) * lowSub;
      var tmp_1;
      if (equals($this.nd_1, Genre_ROCK_getInstance())) {
        // Inline function 'kotlin.math.max' call
        tmp_1 = Math.max(sound, 0.7);
      } else {
        tmp_1 = sound;
      }
      tmp = tmp_1;
    }
  }
  var target = tmp;
  if ($this.me_1 || equals($this.nd_1, Genre_HARDSTYLE_getInstance()) || equals($this.od_1, Genre_RAP_getInstance()) || contains_0(get_CALM_LOCK(), $this.od_1) || equals($this.od_1, Genre_STANDARD_getInstance()))
    $this.ne_1 = 0.0;
  else if (f.sb_1 > 0.4) {
    var tmp_2 = $this;
    var tmp_3 = $this.ne_1;
    var tmp_4 = target - $this.ne_1;
    // Inline function 'kotlin.math.exp' call
    var x = -dt / 4.0;
    tmp_2.ne_1 = tmp_3 + tmp_4 * (1.0 - Math.exp(x));
  }
}
function audioGuess($this, bpm) {
  return $this.ee_1 > 0.25 && $this.ge_1 >= 2.3 && (138.0 <= bpm ? bpm <= 250.0 : false) ? Genre_HARDSTYLE_getInstance() : $this.ee_1 > 0.2 && $this.fe_1 > 0.53 && $this.ge_1 > 2.3 && (138.0 <= bpm ? bpm <= 250.0 : false) ? Genre_HARDSTYLE_getInstance() : $this.id_1.equals(Genre_HARDSTYLE_getInstance()) && compare($this.kd_1, $this.ae_1) >= 0 && $this.ee_1 > 0.12 && $this.ge_1 >= 2.0 ? Genre_HARDSTYLE_getInstance() : $this.ee_1 > 0.2 && $this.ge_1 < 2.2 && $this.fe_1 < 0.5 && $this.he_1 > 1.2 ? Genre_ROCK_getInstance() : $this.fe_1 > 0.6 && $this.ee_1 < 0.15 && (bpm < 110.0 || $this.ge_1 < 2.0) ? Genre_RAP_getInstance() : (118.0 <= bpm ? bpm <= 136.0 : false) && $this.ge_1 >= 1.8 && $this.ee_1 < 0.2 ? Genre_EDM_getInstance() : Genre_STANDARD_getInstance();
}
function commit($this, g, now, why) {
  if (g.equals($this.id_1))
    return Unit_instance;
  $this.jd_1 = $this.id_1;
  $this.id_1 = g;
  $this.kd_1 = now;
  $this.ce_1 = g;
  $this.de_1 = now;
  $this.ld_1 = now;
  $this.qd_1 = why;
  if (g.equals(Genre_HARDSTYLE_getInstance()) && !(why === 'valgt'))
    $this.me_1 = true;
  RaveLog_getInstance().pe('RaveGenre', fmt('\u2192 ' + g.ad_1 + ' (' + why + ') apple=' + $this.zd_1 + ' grit=%.2f sub=%.2f kick/s=%.2f snare/s=%.2f', [$this.ee_1, $this.fe_1, $this.ge_1, $this.he_1]));
}
function update$avg(decay, old, v) {
  return old * decay + v * (1.0 - decay);
}
function GenreDetector() {
  this.id_1 = Genre_HARDSTYLE_getInstance();
  this.jd_1 = Genre_HARDSTYLE_getInstance();
  this.kd_1 = new Long(0, 0);
  this.ld_1 = new Long(0, 0);
  this.md_1 = false;
  this.nd_1 = null;
  this.od_1 = null;
  this.pd_1 = false;
  this.qd_1 = '';
  this.rd_1 = 0.0;
  this.sd_1 = 0.0;
  this.td_1 = 0.0;
  this.ud_1 = 0.0;
  this.vd_1 = new Float32Array(get_entries().m());
  this.wd_1 = null;
  this.xd_1 = null;
  this.yd_1 = null;
  this.zd_1 = null;
  this.ae_1 = new Long(0, 0);
  this.be_1 = new Long(0, 0);
  this.ce_1 = Genre_HARDSTYLE_getInstance();
  this.de_1 = new Long(0, 0);
  this.ee_1 = 0.0;
  this.fe_1 = 0.0;
  this.ge_1 = 0.0;
  this.he_1 = 0.0;
  this.ie_1 = 0.0;
  this.je_1 = 0.0;
  this.ke_1 = new Long(0, 0);
  this.le_1 = new Long(0, 0);
  this.me_1 = false;
  this.ne_1 = 0.1;
}
protoOf(GenreDetector).qe = function () {
  return this.me_1 && this.od_1 == null;
};
protoOf(GenreDetector).re = function (now) {
  this.nd_1 = null;
  this.zd_1 = null;
  this.ae_1 = now;
  this.md_1 = false;
  this.me_1 = false;
  this.od_1 = null;
  this.pd_1 = false;
  this.le_1 = new Long(0, 0);
  fill_0(this.vd_1, 0.0);
  this.qd_1 = '';
  this.xd_1 = null;
  this.yd_1 = null;
  this.rd_1 = 0.0;
  this.sd_1 = 0.0;
  this.td_1 = 0.0;
  this.ud_1 = 0.0;
  this.ne_1 = 0.1;
  if (!this.id_1.equals(Genre_STANDARD_getInstance())) {
    this.jd_1 = this.id_1;
    this.id_1 = Genre_STANDARD_getInstance();
    this.kd_1 = now;
  }
  this.ce_1 = this.id_1;
  this.de_1 = now;
};
protoOf(GenreDetector).se = function (appleGenre, appleExact, deezerGenres, chosen, now) {
  this.pd_1 = true;
  this.zd_1 = appleGenre;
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
  tmp.nd_1 = a == null ? d : a;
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
  if (!((chosen == null ? this.yd_1 : chosen) == null)) {
    tmp_2 = to(ensureNotNull(chosen == null ? this.yd_1 : chosen), 'du');
  } else {
    if (!(this.xd_1 == null)) {
      tmp_2 = to(ensureNotNull(this.xd_1), 'stil-l\xE6rer');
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
  var lock = _destruct__k2r9zo.aa();
  var why = _destruct__k2r9zo.ba();
  if (!(lock == null)) {
    this.od_1 = lock;
    if (!equals(lock, Genre_HARDSTYLE_getInstance())) {
      this.me_1 = false;
      this.le_1 = new Long(0, 0);
    }
    if (equals(lock, Genre_RAP_getInstance()) || get_CALM_LOCK().p(lock))
      this.ne_1 = 0.0;
    if (this.wd_1 == null) {
      commit(this, lock, now, why);
      announce(this, now);
    }
    this.qd_1 = why;
    return Unit_instance;
  }
  var tmp4_elvis_lhs = this.nd_1;
  var tmp_3;
  if (tmp4_elvis_lhs == null) {
    return Unit_instance;
  } else {
    tmp_3 = tmp4_elvis_lhs;
  }
  var g = tmp_3;
  var src = !(a == null) ? 'Apple: ' + appleGenre : 'Deezer: ' + deezerName;
  if (this.wd_1 == null && !g.equals(Genre_EDM_getInstance())) {
    commit(this, g, now, src);
    announce(this, now);
    this.qd_1 = src;
  }
};
protoOf(GenreDetector).te = function (f, now) {
  var tmp;
  if (equalsLong(this.be_1, new Long(0, 0))) {
    tmp = 0.0;
  } else {
    // Inline function 'kotlin.Long.div' call
    var this_0 = subtract(now, this.be_1);
    var tmp$ret$0 = toNumber(this_0) / 1000.0;
    tmp = coerceIn_0(tmp$ret$0, 0.0, 0.2);
  }
  var dt = tmp;
  this.be_1 = now;
  // Inline function 'kotlin.math.exp' call
  var x = -dt / 8.0;
  var decay = Math.exp(x);
  this.ee_1 = update$avg(decay, this.ee_1, f.yb_1);
  this.fe_1 = update$avg(decay, this.fe_1, f.cc_1);
  var kickHit = f.qb_1 > 0.95 && this.ie_1 <= 0.95 ? 1.0 : 0.0;
  var snareHit = f.ac_1 > 0.95 && this.je_1 <= 0.95 ? 1.0 : 0.0;
  this.ie_1 = f.qb_1;
  this.je_1 = f.ac_1;
  this.ge_1 = this.ge_1 * decay + kickHit / 8.0;
  this.he_1 = this.he_1 * decay + snareHit / 8.0;
  updateRockness(this, f, dt);
  var _array__4zh2yp = this.vd_1;
  var _index_0__fvwizt = this.id_1.g1_1;
  _array__4zh2yp[_index_0__fvwizt] = _array__4zh2yp[_index_0__fvwizt] + dt;
  if (f.sb_1 > 0.05)
    this.ud_1 = this.ud_1 + dt;
  var tmp_0 = this;
  var tmp_1 = this.sd_1;
  var tmp_2 = f.sb_1 - this.sd_1;
  // Inline function 'kotlin.math.exp' call
  var x_0 = -dt / 1.5;
  tmp_0.sd_1 = tmp_1 + tmp_2 * (1.0 - Math.exp(x_0));
  var tmp_3 = this;
  var tmp_4 = this.td_1;
  var tmp_5 = f.sb_1 - this.td_1;
  // Inline function 'kotlin.math.exp' call
  var x_1 = -dt / (this.ud_1 < 10.0 ? 1.5 : 40.0);
  tmp_3.td_1 = tmp_4 + tmp_5 * (1.0 - Math.exp(x_1));
  var lift = this.ud_1 < 10.0 ? 0.0 : coerceIn_0((this.sd_1 - this.td_1 - 0.015) / 0.07, 0.0, 1.0);
  var tmp_6 = this;
  var tmp_7 = this.rd_1;
  var tmp_8 = lift - this.rd_1;
  // Inline function 'kotlin.math.exp' call
  var x_2 = -dt / 0.8;
  tmp_6.rd_1 = tmp_7 + tmp_8 * (1.0 - Math.exp(x_2));
  if (compare(subtract(now, this.ke_1), new Long(5000, 0)) >= 0) {
    this.ke_1 = now;
    RaveLog_getInstance().pe('RaveGenre', fmt('n\xE5=' + this.id_1.ad_1 + ' apple=' + this.zd_1 + ' bpm=%.0f grit=%.2f sub=%.2f kick/s=%.2f snare/s=%.2f rock=%.2f refreng=%.2f \u2192 lyd sier ' + audioGuess(this, f.zb_1).ad_1, [f.zb_1, this.ee_1, this.fe_1, this.ge_1, this.he_1, this.ne_1, this.rd_1]));
  }
  var tmp0_safe_receiver = this.wd_1;
  if (tmp0_safe_receiver == null)
    null;
  else {
    // Inline function 'kotlin.let' call
    if (!tmp0_safe_receiver.equals(this.id_1)) {
      commit(this, tmp0_safe_receiver, now, 'valgt');
    }
    return this.id_1;
  }
  var tmp1_safe_receiver = this.od_1;
  if (tmp1_safe_receiver == null)
    null;
  else {
    // Inline function 'kotlin.let' call
    if (!tmp1_safe_receiver.equals(this.id_1)) {
      // Inline function 'kotlin.text.ifBlank' call
      var this_1 = this.qd_1;
      var tmp_9;
      if (isBlank(this_1)) {
        tmp_9 = 'l\xE5st';
      } else {
        tmp_9 = this_1;
      }
      var tmp$ret$9 = tmp_9;
      commit(this, tmp1_safe_receiver, now, tmp$ret$9);
    }
    return this.id_1;
  }
  var metaKnown = this.pd_1 || compare(subtract(now, this.ae_1), new Long(4000, 0)) >= 0;
  if (!equals(this.nd_1, Genre_ROCK_getInstance()) && f.xb_1 > 0.45 && f.yb_1 > 0.3) {
    if (equalsLong(this.le_1, new Long(0, 0)))
      this.le_1 = now;
  } else if (f.xb_1 < 0.2)
    this.le_1 = new Long(0, 0);
  if (compare(this.le_1, new Long(0, 0)) > 0 && compare(subtract(now, this.le_1), new Long(800, 0)) >= 0 && !this.id_1.equals(Genre_HARDSTYLE_getInstance()) && metaKnown) {
    commit(this, Genre_HARDSTYLE_getInstance(), now, 'r\xE5tt drop');
  }
  if ((this.nd_1 == null || equals(this.nd_1, Genre_EDM_getInstance())) && compare(subtract(now, this.ae_1), new Long(8000, 0)) < 0)
    return this.id_1;
  if (!this.md_1) {
    announce(this, now);
  }
  var audio = audioGuess(this, f.zb_1);
  var calm = f.sb_1 < 0.2;
  var containsArg = f.zb_1;
  var hardstyleTempo = 138.0 <= containsArg ? containsArg <= 250.0 : false;
  var obviousHardstyle = hardstyleTempo && this.ge_1 > 2.2;
  var target = this.me_1 ? Genre_HARDSTYLE_getInstance() : obviousHardstyle && !equals(this.nd_1, Genre_ROCK_getInstance()) && !(contains_0(get_CALM_LOCK(), this.nd_1) || equals(this.nd_1, Genre_RAP_getInstance())) ? Genre_HARDSTYLE_getInstance() : obviousHardstyle && this.ee_1 > 0.12 ? Genre_HARDSTYLE_getInstance() : equals(this.nd_1, Genre_EDM_getInstance()) && hardstyleTempo ? Genre_HARDSTYLE_getInstance() : equals(this.nd_1, Genre_EDM_getInstance()) && this.ee_1 > 0.25 ? Genre_HARDSTYLE_getInstance() : compare(this.le_1, new Long(0, 0)) > 0 ? Genre_HARDSTYLE_getInstance() : calm ? Genre_STANDARD_getInstance() : audio.equals(Genre_HARDSTYLE_getInstance()) ? Genre_HARDSTYLE_getInstance() : !(this.nd_1 == null) ? ensureNotNull(this.nd_1) : audio;
  if (target.equals(Genre_HARDSTYLE_getInstance()) && this.id_1.equals(Genre_HARDSTYLE_getInstance()) && compare(this.kd_1, this.ae_1) >= 0)
    this.me_1 = true;
  if (!target.equals(this.ce_1)) {
    this.ce_1 = target;
    this.de_1 = now;
  }
  var needed = this.id_1.equals(Genre_STANDARD_getInstance()) && !calm ? new Long(1500, 0) : this.ce_1.equals(Genre_HARDSTYLE_getInstance()) && this.ee_1 > 0.3 ? new Long(2000, 0) : this.ce_1.equals(Genre_STANDARD_getInstance()) ? new Long(5000, 0) : new Long(6000, 0);
  if (!this.ce_1.equals(this.id_1) && compare(subtract(now, this.de_1), needed) >= 0) {
    commit(this, this.ce_1, now, calm ? 'rolig del' : 'lyd');
  }
  return this.id_1;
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
  this.we_1 = label;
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
  this.ze_1 = label;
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
  this.af_1 = part;
  this.bf_1 = barInPhrase;
  this.cf_1 = phrase;
  this.df_1 = ready;
  this.ef_1 = subRelDb;
  this.ff_1 = airTrendDb;
  this.gf_1 = build;
  this.hf_1 = grit;
  this.if_1 = screech;
  this.jf_1 = vocalHint;
  this.kf_1 = bpm;
}
protoOf(StructureHud).toString = function () {
  return 'StructureHud(part=' + this.af_1 + ', barInPhrase=' + this.bf_1 + ', phrase=' + this.cf_1 + ', ready=' + this.df_1 + ', subRelDb=' + this.ef_1 + ', airTrendDb=' + this.ff_1 + ', build=' + this.gf_1 + ', grit=' + this.hf_1 + ', screech=' + this.if_1 + ', vocalHint=' + this.jf_1 + ', bpm=' + this.kf_1 + ')';
};
protoOf(StructureHud).hashCode = function () {
  var result = getStringHashCode(this.af_1);
  result = imul_0(result, 31) + this.bf_1 | 0;
  result = imul_0(result, 31) + this.cf_1 | 0;
  result = imul_0(result, 31) + getBooleanHashCode(this.df_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.ef_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.ff_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.gf_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.hf_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.if_1) | 0;
  result = imul_0(result, 31) + getBooleanHashCode(this.jf_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.kf_1) | 0;
  return result;
};
protoOf(StructureHud).equals = function (other) {
  if (this === other)
    return true;
  if (!(other instanceof StructureHud))
    return false;
  if (!(this.af_1 === other.af_1))
    return false;
  if (!(this.bf_1 === other.bf_1))
    return false;
  if (!(this.cf_1 === other.cf_1))
    return false;
  if (!(this.df_1 === other.df_1))
    return false;
  if (!equals(this.ef_1, other.ef_1))
    return false;
  if (!equals(this.ff_1, other.ff_1))
    return false;
  if (!equals(this.gf_1, other.gf_1))
    return false;
  if (!equals(this.hf_1, other.hf_1))
    return false;
  if (!equals(this.if_1, other.if_1))
    return false;
  if (!(this.jf_1 === other.jf_1))
    return false;
  if (!equals(this.kf_1, other.kf_1))
    return false;
  return true;
};
function PartyTuning() {
  PartyTuning_instance = this;
  this.lf_1 = -2.5;
  this.mf_1 = 2.0;
  this.nf_1 = -3.0;
  this.of_1 = -1.5;
  this.pf_1 = -4.0;
  this.qf_1 = 2.0;
  this.rf_1 = -99.0;
  this.sf_1 = 0.02;
  this.tf_1 = -0.04;
  this.uf_1 = false;
}
var PartyTuning_instance;
function PartyTuning_getInstance() {
  if (PartyTuning_instance == null)
    new PartyTuning();
  return PartyTuning_instance;
}
function followMap($this, next, f, now) {
  $this.fh_1 = true;
  var a = $this.bh_1.ni_1;
  if (next.equals(SongPart_DROP_getInstance())) {
    var tmp;
    if (a == null) {
      tmp = null;
    } else {
      // Inline function 'kotlin.let' call
      tmp = a.xi_1.equals(SongPart_DROP_getInstance()) ? a.ej_1 : a.ej_1 + 1 | 0;
    }
    var tmp1_elvis_lhs = tmp;
    var number = tmp1_elvis_lhs == null ? 0 : tmp1_elvis_lhs;
    if ($this.vf_1.equals(SongPart_DROP_getInstance()) && !$this.wf_1.equals(DropKind_PENDING_getInstance()) && !$this.wf_1.equals(DropKind_NONE_getInstance()) && (number === 0 || $this.ch_1 === 0 || number === $this.ch_1)) {
      if (number > 0) {
        $this.ch_1 = number;
        // Inline function 'kotlin.collections.getOrPut' call
        var this_0 = $this.dh_1;
        var value = this_0.c1(number);
        var tmp_0;
        if (value == null) {
          var answer = $this.ei_1;
          this_0.r2(number, answer);
          tmp_0 = answer;
        } else {
          tmp_0 = value;
        }
      }
      return Unit_instance;
    }
    var counted = $this.vf_1.equals(SongPart_DROP_getInstance()) && $this.wf_1.equals(DropKind_NONE_getInstance());
    $this.ch_1 = number;
    var early = $this.vf_1.equals(SongPart_DROP_getInstance());
    if (!early) {
      $this.ai_1 = now;
      var tmp_1 = $this;
      var tmp0 = $this.fg_1;
      // Inline function 'kotlin.comparisons.minOf' call
      var b = $this.og_1 + 3.0;
      tmp_1.bi_1 = Math.min(tmp0, b);
      $this.ci_1 = $this.dg_1;
      voteBoundary($this, f.jc_1);
    }
    var moreToCome = !(a == null) && number < a.fj_1;
    var tmp_2 = $this;
    var tmp_3;
    var tmp_4;
    if (number > 0) {
      var tmp2_safe_receiver = $this.bh_1.mi_1;
      tmp_4 = (tmp2_safe_receiver == null ? null : tmp2_safe_receiver.jj_1) === true;
    } else {
      tmp_4 = false;
    }
    if (tmp_4) {
      tmp_3 = number;
    } else {
      if (counted) {
        tmp_3 = $this.ei_1;
      } else {
        var tmp3_elvis_lhs = $this.dh_1.c1(number);
        tmp_3 = tmp3_elvis_lhs == null ? $this.ei_1 + 1 | 0 : tmp3_elvis_lhs;
      }
    }
    tmp_2.ei_1 = tmp_3;
    if (number > 0) {
      var tmp0_0 = $this.dh_1;
      // Inline function 'kotlin.collections.set' call
      var value_0 = $this.ei_1;
      tmp0_0.r2(number, value_0);
    }
    $this.lg_1 = now;
    $this.wh_1 = false;
    $this.xh_1 = true;
    $this.di_1 = new Long(0, 0);
    $this.yh_1 = new Long(0, 0);
    $this.gi_1 = $this.fi_1 ? 0.1 : 0.0;
    $this.fi_1 = false;
    $this.wf_1 = $this.ah_1 >= 0.6 && !moreToCome ? DropKind_LAST_getInstance() : $this.ei_1 === 1 ? DropKind_FIRST_getInstance() : DropKind_MIDDLE_getInstance();
    show($this, $this.wf_1.ze_1, now, true);
    enter($this, SongPart_DROP_getInstance(), now, 'sangkart');
  } else {
    if ((a == null ? null : a.yi_1) === true)
      $this.fi_1 = true;
    $this.wf_1 = DropKind_NONE_getInstance();
    $this.gi_1 = 0.0;
    $this.di_1 = new Long(0, 0);
    $this.ch_1 = 0;
    if (!$this.vf_1.equals(next)) {
      enter($this, next, now, 'sangkart');
    }
    if (!next.equals(SongPart_INTRO_getInstance()))
      $this.xh_1 = true;
    $this.wh_1 = next.equals(SongPart_BUILDUP_getInstance()) || next.equals(SongPart_BREAKDOWN_getInstance()) || next.equals(SongPart_VOCAL_getInstance()) || next.equals(SongPart_ANTI_CLIMAX_getInstance());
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
  if (!always && (text === $this.xf_1 || compare(subtract(now, $this.ii_1), new Long(6000, 0)) < 0))
    return Unit_instance;
  $this.xf_1 = text;
  $this.yf_1 = now;
  $this.ii_1 = now;
}
function enter($this, next, now, why) {
  if (next.equals($this.vf_1))
    return Unit_instance;
  RaveLog_getInstance().pe('RaveGenre', 'del: ' + $this.vf_1.we_1 + ' \u2192 ' + next.we_1 + ' (' + why + ')');
  if ($this.vf_1.equals(SongPart_DROP_getInstance()))
    $this.sh_1 = now;
  if (next.equals(SongPart_DROP_getInstance())) {
    $this.mh_1 = new Long(0, 0);
    $this.th_1 = new Long(0, 0);
  }
  $this.vf_1 = next;
  $this.cg_1 = now;
  switch (next.g1_1) {
    case 3:
      $this.wh_1 = true;
      $this.xh_1 = true;
      show($this, 'BUILD-UP', now);
      break;
    case 2:
      $this.wh_1 = true;
      $this.xh_1 = true;
      show($this, 'BREAKDOWN', now);
      break;
    case 1:
      $this.wh_1 = true;
      $this.xh_1 = true;
      show($this, 'BREAKDOWN (SYNG?)', now);
      break;
    case 7:
      $this.wh_1 = true;
      $this.xh_1 = true;
      show($this, 'ANTI-CLIMAX', now);
      break;
    default:
      break;
  }
}
function voteBoundary($this, beat) {
  var _array__4zh2yp = $this.ji_1;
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
  this.vf_1 = SongPart_INTRO_getInstance();
  this.wf_1 = DropKind_NONE_getInstance();
  this.xf_1 = '';
  this.yf_1 = new Long(0, 0);
  this.zf_1 = new StructureHud();
  this.ag_1 = new Long(0, 0);
  this.bg_1 = new Long(0, 0);
  this.cg_1 = new Long(0, 0);
  this.dg_1 = 0.0;
  this.eg_1 = 0.0;
  this.fg_1 = 0.0;
  this.gg_1 = 0.0;
  this.hg_1 = 0.0;
  this.ig_1 = 0.0;
  this.jg_1 = 0.0;
  this.kg_1 = 0.0;
  this.lg_1 = new Long(0, 0);
  this.mg_1 = new Long(0, 0);
  this.ng_1 = 0.0;
  this.og_1 = 0.0;
  this.pg_1 = 0.0;
  this.qg_1 = 0.0;
  this.rg_1 = 0.0;
  this.sg_1 = new Long(0, 0);
  this.tg_1 = false;
  this.ug_1 = false;
  this.vg_1 = new Long(0, 0);
  this.wg_1 = true;
  this.xg_1 = false;
  this.yg_1 = false;
  this.zg_1 = 1600.0;
  this.ah_1 = -1.0;
  this.bh_1 = new SongMapFollower();
  this.ch_1 = 0;
  this.dh_1 = HashMap_init_$Create$();
  this.eh_1 = new Long(0, 0);
  this.fh_1 = false;
  this.gh_1 = 0.0;
  this.hh_1 = 0.0;
  this.ih_1 = 0.0;
  this.jh_1 = 0.0;
  this.kh_1 = 0.0;
  this.lh_1 = 0.0;
  this.mh_1 = new Long(0, 0);
  this.nh_1 = null;
  this.oh_1 = null;
  this.ph_1 = 0.0;
  this.qh_1 = new Long(0, 0);
  this.rh_1 = 0.0;
  this.sh_1 = new Long(0, 0);
  this.th_1 = new Long(0, 0);
  this.uh_1 = 0.0;
  this.vh_1 = 0.0;
  this.wh_1 = false;
  this.xh_1 = false;
  this.yh_1 = new Long(0, 0);
  this.zh_1 = new Long(0, 0);
  this.ai_1 = new Long(0, 0);
  this.bi_1 = 0.0;
  this.ci_1 = 0.0;
  this.di_1 = new Long(0, 0);
  this.ei_1 = 0;
  this.fi_1 = false;
  this.gi_1 = 0.0;
  this.hi_1 = 0.4;
  this.ii_1 = new Long(0, 0);
  this.ji_1 = new Int32Array(32);
  this.ki_1 = -1;
}
protoOf(HardstyleStructure).oj = function () {
  return this.vf_1.equals(SongPart_DROP_getInstance()) && !this.wf_1.equals(DropKind_PENDING_getInstance());
};
protoOf(HardstyleStructure).pj = function () {
  return this.ei_1;
};
protoOf(HardstyleStructure).qj = function () {
  return this.bh_1.ni_1;
};
protoOf(HardstyleStructure).rj = function () {
  return this.bh_1.pi_1;
};
protoOf(HardstyleStructure).re = function (now) {
  this.vf_1 = SongPart_INTRO_getInstance();
  this.wf_1 = DropKind_NONE_getInstance();
  this.xf_1 = '';
  this.yf_1 = new Long(0, 0);
  this.zf_1 = new StructureHud();
  this.bg_1 = now;
  this.cg_1 = now;
  this.tg_1 = false;
  this.ug_1 = false;
  this.vg_1 = new Long(0, 0);
  this.mh_1 = new Long(0, 0);
  this.th_1 = new Long(0, 0);
  this.uh_1 = 0.0;
  this.vh_1 = 0.0;
  this.sh_1 = new Long(0, 0);
  this.oh_1 = null;
  this.ph_1 = 0.0;
  this.rh_1 = 0.0;
  this.qh_1 = new Long(0, 0);
  this.wh_1 = false;
  this.xh_1 = false;
  this.yh_1 = new Long(0, 0);
  this.zh_1 = new Long(0, 0);
  this.ai_1 = new Long(0, 0);
  this.di_1 = new Long(0, 0);
  this.ei_1 = 0;
  this.fi_1 = false;
  this.gi_1 = 0.0;
  this.hi_1 = 0.4;
  this.ii_1 = new Long(0, 0);
  fill(this.ji_1, 0);
  this.ki_1 = -1;
  this.sg_1 = new Long(0, 0);
  this.pg_1 = 0.0;
  this.ig_1 = 0.0;
  this.bh_1.sj(null);
  this.fh_1 = false;
  this.eh_1 = new Long(0, 0);
  this.ch_1 = 0;
  this.dh_1.z2();
  this.jg_1 = 0.0;
  this.kg_1 = 0.0;
  this.lg_1 = new Long(0, 0);
  this.mg_1 = new Long(0, 0);
};
protoOf(HardstyleStructure).sj = function (map) {
  this.bh_1.sj(map);
  this.fh_1 = false;
  this.ch_1 = 0;
  this.dh_1.z2();
};
protoOf(HardstyleStructure).tj = function () {
  return this.bh_1.uj();
};
protoOf(HardstyleStructure).vj = function (f, now, positionMs, durationMs) {
  var tmp;
  if (equalsLong(this.ag_1, new Long(0, 0))) {
    tmp = 0.0;
  } else {
    // Inline function 'kotlin.Long.div' call
    var this_0 = subtract(now, this.ag_1);
    var tmp$ret$0 = toNumber(this_0) / 1000.0;
    tmp = coerceIn_0(tmp$ret$0, 0.0, 0.2);
  }
  var dt = tmp;
  this.ag_1 = now;
  if (equalsLong(this.bg_1, new Long(0, 0))) {
    this.bg_1 = now;
    this.cg_1 = now;
  }
  var subDb = db(this, f.hc_1);
  var airDb = db(this, f.gc_1);
  if (!this.tg_1) {
    this.dg_1 = subDb;
    this.eg_1 = subDb;
    this.fg_1 = subDb;
    this.gg_1 = airDb;
    this.hg_1 = airDb;
    this.ng_1 = subDb;
    this.og_1 = subDb;
    this.jg_1 = f.nc_1;
    this.kg_1 = f.nc_1;
    this.tg_1 = true;
    this.gh_1 = subDb;
    this.hh_1 = airDb;
    this.ih_1 = db(this, f.ic_1);
    this.jh_1 = this.gh_1;
    this.kh_1 = this.hh_1;
    this.lh_1 = this.ih_1;
  }
  if (!this.ug_1 && compare(subtract(now, this.bg_1), new Long(1500, 0)) >= 0 && compare(positionMs, new Long(0, 0)) >= 0) {
    this.ug_1 = true;
    if (compare(subtract(positionMs, subtract(now, this.bg_1)), new Long(30000, 0)) > 0) {
      this.xh_1 = true;
      this.wh_1 = true;
    }
  }
  this.dg_1 = update$ema(dt, this.dg_1, subDb, 0.25);
  this.eg_1 = update$ema(dt, this.eg_1, subDb, 1.0);
  this.fg_1 = update$ema(dt, this.fg_1, subDb, 8.0);
  var tmp_0 = this;
  var tmp0 = this.eg_1;
  // Inline function 'kotlin.math.max' call
  var b = this.ng_1 - dt * (6.0 / 25.0);
  tmp_0.ng_1 = Math.max(tmp0, b);
  var tmp_1 = this;
  var tmp0_0 = this.eg_1;
  // Inline function 'kotlin.comparisons.minOf' call
  var b_0 = this.og_1 + dt * 1.5;
  tmp_1.og_1 = Math.min(tmp0_0, b_0);
  this.gg_1 = update$ema(dt, this.gg_1, airDb, 1.0);
  this.hg_1 = update$ema(dt, this.hg_1, airDb, 8.0);
  this.ig_1 = update$ema(dt, this.ig_1, f.yb_1, 1.0);
  this.gh_1 = update$ema(dt, this.gh_1, subDb, 2.0);
  this.hh_1 = update$ema(dt, this.hh_1, airDb, 2.0);
  this.ih_1 = update$ema(dt, this.ih_1, db(this, f.ic_1), 2.0);
  var fall = dt * 0.05;
  var tmp_2 = this;
  var tmp0_1 = this.gh_1;
  // Inline function 'kotlin.math.max' call
  var b_1 = this.jh_1 - fall;
  tmp_2.jh_1 = Math.max(tmp0_1, b_1);
  var tmp_3 = this;
  var tmp0_2 = this.hh_1;
  // Inline function 'kotlin.math.max' call
  var b_2 = this.kh_1 - fall;
  tmp_3.kh_1 = Math.max(tmp0_2, b_2);
  var tmp_4 = this;
  var tmp0_3 = this.ih_1;
  // Inline function 'kotlin.math.max' call
  var b_3 = this.lh_1 - fall;
  tmp_4.lh_1 = Math.max(tmp0_3, b_3);
  this.uh_1 = (this.hh_1 - this.kh_1 + (this.ih_1 - this.lh_1)) / 2.0;
  this.vh_1 = this.gh_1 - this.jh_1;
  var warmedUp = compare(subtract(now, this.bg_1), new Long(20000, 0)) > 0;
  var print = this.nh_1;
  if (!(print == null) && PartyTuning_getInstance().uf_1 && f.vb_1.m() === print.length) {
    var tmp0_elvis_lhs = this.oh_1;
    var tmp_5;
    if (tmp0_elvis_lhs == null) {
      // Inline function 'kotlin.also' call
      var this_1 = new Float32Array(print.length);
      this.oh_1 = this_1;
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
        e[i] = e[i] + (f.vb_1.n(i) - e[i]) * a;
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
    if (this.ph_1 === 0.0) {
      tmp_9 = like;
    } else {
      var tmp_10 = this.ph_1;
      var tmp_11 = like - this.ph_1;
      // Inline function 'kotlin.math.exp' call
      var x_1 = -dt / 30.0;
      tmp_9 = tmp_10 + tmp_11 * (1.0 - Math.exp(x_1));
    }
    tmp_8.ph_1 = tmp_9;
    this.rh_1 = like - this.ph_1;
  }
  var printOk = !(print == null) && PartyTuning_getInstance().uf_1 && warmedUp;
  this.jg_1 = update$ema(dt, this.jg_1, f.nc_1, 1.0);
  this.kg_1 = update$ema(dt, this.kg_1, f.nc_1, 8.0);
  var kickHit = f.qb_1 > 0.95 && this.rg_1 <= 0.95;
  var snareHit = f.ac_1 > 0.95 && this.qg_1 <= 0.95;
  this.rg_1 = f.qb_1;
  this.qg_1 = f.ac_1;
  if (kickHit)
    this.sg_1 = now;
  var tmp_12 = this;
  var tmp_13 = this.pg_1;
  // Inline function 'kotlin.math.exp' call
  var x_2 = -dt / 2.0;
  tmp_12.pg_1 = tmp_13 * Math.exp(x_2) + (snareHit ? 1.0 : 0.0) / 2.0;
  var tmp_14;
  var containsArg = f.zb_1;
  if (100.0 <= containsArg ? containsArg <= 260.0 : false) {
    tmp_14 = 240000.0 / f.zb_1;
  } else {
    tmp_14 = 1600.0;
  }
  var barMs = tmp_14;
  this.zg_1 = barMs;
  var forced = this.xg_1 || compare(now, this.vg_1) < 0;
  this.yg_1 = (!this.xg_1 && compare(now, this.vg_1) < 0);
  var subRel = this.eg_1 - this.fg_1;
  var subHitRel = this.dg_1 - this.fg_1;
  var airTrend = this.gg_1 - this.hg_1;
  var songFraction = compare(durationMs, new Long(0, 0)) > 0 && compare(positionMs, new Long(0, 0)) >= 0 ? toNumber(positionMs) / toNumber(durationMs) : -1.0;
  this.ah_1 = songFraction;
  var remainingMs = compare(durationMs, new Long(0, 0)) > 0 && compare(positionMs, new Long(0, 0)) >= 0 ? subtract(durationMs, positionMs) : new Long(-1, -1);
  var kickGone = equalsLong(this.sg_1, new Long(0, 0)) || toNumber(subtract(now, this.sg_1)) > barMs;
  if (!this.xh_1 && toNumber(subtract(now, this.bg_1)) > 32 * barMs)
    this.xh_1 = true;
  var riser = airTrend > 0.0 ? coerceIn_0((this.jg_1 - this.kg_1) / 0.12, 0.0, 1.0) : 0.0;
  var build = 0.4 * coerceIn_0(-subRel / 6.0, 0.0, 1.0) + 0.25 * coerceIn_0(airTrend / 4.0, 0.0, 1.0) + 0.15 * coerceIn_0((this.pg_1 - 1.0) / 3.0, 0.0, 1.0) + 0.2 * riser;
  var buildEvidence = build >= 0.55 && subRel < -3.0 && (airTrend > 1.5 || this.pg_1 > 2.0 || riser > 0.5);
  if (buildEvidence) {
    if (equalsLong(this.yh_1, new Long(0, 0)))
      this.yh_1 = now;
    this.zh_1 = new Long(0, 0);
  } else {
    if (equalsLong(this.zh_1, new Long(0, 0)))
      this.zh_1 = now;
    if (compare(subtract(now, this.zh_1), new Long(1000, 0)) > 0)
      this.yh_1 = new Long(0, 0);
  }
  var subUp = (subHitRel >= 6.0 || (this.dg_1 - this.og_1 >= 6.0 && this.dg_1 >= this.ng_1 - 3.0)) && f.hc_1 > 8.0;
  if (!subUp)
    this.eh_1 = new Long(0, 0);
  else if (equalsLong(this.eh_1, new Long(0, 0)))
    this.eh_1 = now;
  var slam = subUp && compare(subtract(now, this.eh_1), new Long(500, 0)) < 0 && compare(subtract(now, this.sg_1), new Long(300, 0)) < 0;
  var tmp_15;
  if (forced) {
    this.bh_1.ab(new Long(-1, -1), false, barMs);
    tmp_15 = null;
  } else {
    tmp_15 = this.bh_1.ab(positionMs, slam, barMs);
  }
  var mapped = tmp_15;
  var tmp_16;
  if (equals(mapped, SongPart_BUILDUP_getInstance())) {
    var tmp1_safe_receiver = this.bh_1.ni_1;
    var tmp_17;
    if (tmp1_safe_receiver == null) {
      tmp_17 = null;
    } else {
      // Inline function 'kotlin.let' call
      tmp_17 = (tmp1_safe_receiver.hj_1.equals(MapSource_TAP_getInstance()) && !tmp1_safe_receiver.yi_1);
    }
    tmp_16 = tmp_17 === true;
  } else {
    tmp_16 = false;
  }
  var liveMayDrop = tmp_16;
  this.fh_1 = false;
  if (!(mapped == null) && !(liveMayDrop && slam) && !(liveMayDrop && this.vf_1.equals(SongPart_DROP_getInstance()))) {
    followMap(this, mapped, f, now);
  } else {
    if (this.vf_1.g1_1 === 4) {
      if (!forced && this.wf_1.equals(DropKind_PENDING_getInstance()) && toNumber(subtract(now, this.ai_1)) >= barMs) {
        var atLoudLevel = this.eg_1 >= this.ng_1 - 3.0 && !kickGone && this.eg_1 - this.bi_1 >= 1.5;
        var fullEnough = !warmedUp || (this.uh_1 >= PartyTuning_getInstance().pf_1 && this.vh_1 >= PartyTuning_getInstance().rf_1);
        if (!fullEnough) {
          this.wf_1 = DropKind_NONE_getInstance();
          this.og_1 = this.eg_1;
          RaveLog_getInstance().pe('RaveGenre', fmt('ikke drop: diskant/vokal %.1f dB under toppen', [-this.uh_1]));
          enter(this, SongPart_BREAKDOWN_getInstance(), now, 'ikke fullt nok for drop');
        } else if (this.eg_1 - this.bi_1 >= 3.0 || atLoudLevel || (printOk && !kickGone && this.rh_1 >= PartyTuning_getInstance().sf_1)) {
          this.ei_1 = this.ei_1 + 1 | 0;
          this.lg_1 = this.ai_1;
          this.wh_1 = false;
          this.gi_1 = this.fi_1 ? 0.1 : 0.0;
          this.fi_1 = false;
          this.wf_1 = songFraction >= 0.6 ? DropKind_LAST_getInstance() : this.ei_1 === 1 ? DropKind_FIRST_getInstance() : DropKind_MIDDLE_getInstance();
          show(this, this.wf_1.ze_1, now, true);
          RaveLog_getInstance().pe('RaveGenre', fmt('ekte drop #' + this.ei_1 + ' \u2192 ' + this.wf_1.ze_1 + ' (%.0f%% ut, sub +%.1f dB)', [songFraction * 100.0, this.eg_1 - this.bi_1]));
        } else {
          this.fi_1 = true;
          this.wf_1 = DropKind_NONE_getInstance();
          if (f.ec_1 > 0.35 && this.ig_1 > 0.25) {
            RaveLog_getInstance().pe('RaveGenre', fmt('ANTI-CLIMAX (sub bare +%.1f dB, screech %.2f)', [this.eg_1 - this.bi_1, f.ec_1]));
            enter(this, SongPart_ANTI_CLIMAX_getInstance(), now, 'anti-climax');
          } else {
            show(this, 'FAKE DROP', now, compare(subtract(now, this.mg_1), new Long(8000, 0)) > 0);
            RaveLog_getInstance().pe('RaveGenre', fmt('FAKE DROP (sub bare +%.1f dB etter 1 takt)', [this.eg_1 - this.bi_1]));
            enter(this, kickGone ? SongPart_BREAKDOWN_getInstance() : SongPart_BUILDUP_getInstance(), now, 'fake drop');
          }
          this.mg_1 = now;
          this.og_1 = this.eg_1;
          this.wh_1 = true;
        }
      }
      if (!forced && this.vf_1.equals(SongPart_DROP_getInstance()) && !this.wf_1.equals(DropKind_PENDING_getInstance())) {
        if (this.eg_1 < this.ci_1 - 6.0 || kickGone) {
          if (equalsLong(this.di_1, new Long(0, 0)))
            this.di_1 = now;
        } else
          this.di_1 = new Long(0, 0);
        if (compare(this.di_1, new Long(0, 0)) > 0 && toNumber(subtract(now, this.di_1)) >= barMs) {
          this.wf_1 = DropKind_NONE_getInstance();
          this.gi_1 = 0.0;
          this.di_1 = new Long(0, 0);
          enter(this, kickGone ? SongPart_BREAKDOWN_getInstance() : compare(this.yh_1, new Long(0, 0)) > 0 ? SongPart_BUILDUP_getInstance() : SongPart_GROOVE_getInstance(), now, 'bassen borte i 1 takt');
        } else if (compare(this.yh_1, new Long(0, 0)) > 0 && compare(subtract(now, this.yh_1), new Long(2000, 0)) >= 0) {
          this.wf_1 = DropKind_NONE_getInstance();
          this.gi_1 = 0.0;
          this.di_1 = new Long(0, 0);
          enter(this, SongPart_BUILDUP_getInstance(), now, 'build-up inni dropet');
        } else if (warmedUp) {
          var buildSig = this.vh_1 < PartyTuning_getInstance().nf_1 && this.uh_1 > PartyTuning_getInstance().of_1;
          var unlike = printOk && PartyTuning_getInstance().tf_1 < 0.0 && this.rh_1 < PartyTuning_getInstance().tf_1;
          var dull = this.uh_1 < PartyTuning_getInstance().lf_1 || unlike;
          this.th_1 = buildSig ? equalsLong(this.th_1, new Long(0, 0)) ? now : this.th_1 : new Long(0, 0);
          this.mh_1 = dull ? equalsLong(this.mh_1, new Long(0, 0)) ? now : this.mh_1 : new Long(0, 0);
          if (compare(this.th_1, new Long(0, 0)) > 0 && toNumber(subtract(now, this.th_1)) >= barMs) {
            this.wf_1 = DropKind_NONE_getInstance();
            this.gi_1 = 0.0;
            this.th_1 = new Long(0, 0);
            this.mh_1 = new Long(0, 0);
            enter(this, SongPart_BUILDUP_getInstance(), now, 'lite sub, full diskant');
          } else if (compare(this.mh_1, new Long(0, 0)) > 0 && toNumber(subtract(now, this.mh_1)) >= PartyTuning_getInstance().mf_1 * barMs) {
            this.wf_1 = DropKind_NONE_getInstance();
            this.gi_1 = 0.0;
            this.th_1 = new Long(0, 0);
            this.mh_1 = new Long(0, 0);
            enter(this, SongPart_BREAKDOWN_getInstance(), now, fmt('diskant/vokal ned %.1f dB', [this.uh_1]));
          }
        }
      }
    } else {
      var tmp_18;
      if (compare(this.lg_1, new Long(0, 0)) > 0) {
        var tmp_19 = subtract(now, this.lg_1);
        var tmp0_4 = new Long(16000, 0);
        // Inline function 'kotlin.comparisons.minOf' call
        var b_4 = numberToLong(8 * barMs);
        var tmp$ret$14 = compare(tmp0_4, b_4) <= 0 ? tmp0_4 : b_4;
        tmp_18 = compare(tmp_19, tmp$ret$14) < 0;
      } else {
        tmp_18 = false;
      }
      var lockedOut = tmp_18;
      var afterFake = compare(this.mg_1, new Long(0, 0)) > 0 && compare(subtract(now, this.mg_1), numberToLong(2 * barMs)) < 0;
      var unprepared = !this.wh_1 && (this.vf_1.equals(SongPart_INTRO_getInstance()) || this.vf_1.equals(SongPart_GROOVE_getInstance()) || this.vf_1.equals(SongPart_BREAKDOWN_getInstance()));
      var introDropOk = unprepared && toNumber(subtract(now, this.bg_1)) > 16 * barMs;
      var blockedByCorrection = this.xg_1 || (forced && !this.wg_1) || (compare(this.sh_1, new Long(0, 0)) > 0 && toNumber(subtract(now, this.sh_1)) < PartyTuning_getInstance().qf_1 * barMs);
      var mayDrop = !lockedOut && !afterFake && !blockedByCorrection && (this.wh_1 || introDropOk || this.vf_1.equals(SongPart_BUILDUP_getInstance()) || this.vf_1.equals(SongPart_BREAKDOWN_getInstance()) || this.vf_1.equals(SongPart_VOCAL_getInstance()) || this.vf_1.equals(SongPart_ANTI_CLIMAX_getInstance()));
      var backFromDip = this.dg_1 - this.og_1 >= 6.0 && this.dg_1 >= this.ng_1 - 3.0;
      var hit = unprepared ? backFromDip : subHitRel >= 6.0 || backFromDip;
      if (mayDrop && hit && f.hc_1 > 8.0 && compare(subtract(now, this.sg_1), new Long(300, 0)) < 0) {
        this.ai_1 = now;
        var tmp_20 = this;
        var tmp0_5 = this.fg_1;
        // Inline function 'kotlin.comparisons.minOf' call
        var b_5 = this.og_1 + 3.0;
        tmp_20.bi_1 = Math.min(tmp0_5, b_5);
        this.ci_1 = this.dg_1;
        this.wf_1 = DropKind_PENDING_getInstance();
        this.xh_1 = true;
        this.vg_1 = new Long(0, 0);
        voteBoundary(this, f.jc_1);
        enter(this, SongPart_DROP_getInstance(), now, fmt('sub +%.1f dB', [subHitRel]));
      } else {
        var next = (compare(new Long(0, 0), remainingMs) <= 0 ? compare(remainingMs, numberToLong(16 * barMs)) <= 0 : false) && compare(subtract(now, this.bg_1), new Long(30000, 0)) > 0 ? SongPart_OUTRO_getInstance() : compare(this.yh_1, new Long(0, 0)) > 0 && compare(subtract(now, this.yh_1), new Long(2000, 0)) >= 0 ? SongPart_BUILDUP_getInstance() : this.vf_1.equals(SongPart_BUILDUP_getInstance()) && compare(this.yh_1, new Long(0, 0)) > 0 ? SongPart_BUILDUP_getInstance() : this.wh_1 && (this.vf_1.equals(SongPart_BUILDUP_getInstance()) || this.vf_1.equals(SongPart_BREAKDOWN_getInstance()) || this.vf_1.equals(SongPart_ANTI_CLIMAX_getInstance())) && f.ec_1 > 0.35 && subRel < -2.0 && !kickGone && this.ig_1 > 0.25 ? SongPart_ANTI_CLIMAX_getInstance() : kickGone && !this.vf_1.equals(SongPart_INTRO_getInstance()) ? f.ic_1 > 3.0 && f.rb_1 > 0.08 ? SongPart_VOCAL_getInstance() : SongPart_BREAKDOWN_getInstance() : kickGone && this.vf_1.equals(SongPart_INTRO_getInstance()) && compare(subtract(now, this.bg_1), new Long(8000, 0)) > 0 ? SongPart_BREAKDOWN_getInstance() : !this.xh_1 ? SongPart_INTRO_getInstance() : SongPart_BREAKDOWN_getInstance();
        if (!forced && !next.equals(this.vf_1) && compare(subtract(now, this.cg_1), numberToLong(barMs)) >= 0) {
          enter(this, next, now, 'takt-bevis');
          if (next.equals(SongPart_BREAKDOWN_getInstance()) && !kickGone)
            this.wh_1 = false;
        }
      }
    }
  }
  var tmp0_6 = get_indices(this.ji_1);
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
    var maxValue = this.ji_1[it];
    do {
      var e_0 = iterator.l();
      var v = this.ji_1[e_0];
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
  var pos = (((f.jc_1 - phase | 0) % 32 | 0) + 32 | 0) % 32 | 0;
  var barInPhrase = (pos / 4 | 0) + 1 | 0;
  // Inline function 'kotlin.floorDiv' call
  var this_2 = f.jc_1 - phase | 0;
  var q = this_2 / 32 | 0;
  if ((this_2 ^ 32) < 0 && !(imul_0(q, 32) === this_2)) {
    q = q - 1 | 0;
  }
  var phrase = q + 1 | 0;
  var tmp_21;
  switch (this.vf_1.g1_1) {
    case 4:
      var tmp_22;
      if (this.wf_1.equals(DropKind_PENDING_getInstance())) {
        tmp_22 = 'DROP?';
      } else {
        // Inline function 'kotlin.text.ifBlank' call
        var this_3 = this.wf_1.ze_1;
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

      tmp_21 = this.vf_1.we_1.toUpperCase();
      break;
  }
  var partName = tmp_21;
  // Inline function 'kotlin.takeIf' call
  var this_4 = this.bh_1.ni_1;
  var tmp_24;
  if (this.fh_1 && this.vf_1.equals(SongPart_BUILDUP_getInstance())) {
    tmp_24 = this_4;
  } else {
    tmp_24 = null;
  }
  var a_0 = tmp_24;
  var toDrop = !(a_0 == null) && !a_0.yi_1 && equals(a_0.bj_1, SongPart_DROP_getInstance()) && !a_0.cj_1;
  var lastMapBar = !(a_0 == null) && !a_0.yi_1 && (a_0.xi_1.equals(SongPart_DROP_getInstance()) || (toDrop && toNumber(a_0.aj_1) <= barMs));
  var tmp_25;
  if (a_0 == null) {
    tmp_25 = build;
  } else if (lastMapBar) {
    tmp_25 = 1.0;
  } else {
    var tmp0_7 = coerceAtMost_0(build, 0.7);
    // Inline function 'kotlin.math.max' call
    var b_6 = a_0.zi_1 * 0.7;
    tmp_25 = Math.max(tmp0_7, b_6);
  }
  var buildShown = tmp_25;
  var barShown = a_0 == null ? barInPhrase : lastMapBar ? 8 : coerceAtMost(barInPhrase, 7);
  var readyShown = a_0 == null ? this.wh_1 : toDrop || lastMapBar;
  this.zf_1 = new StructureHud(partName, barShown, phrase, readyShown, subRel, airTrend, buildShown, this.ig_1, f.ec_1, this.vf_1.equals(SongPart_VOCAL_getInstance()), f.zb_1);
  var bar = f.jc_1 / 4 | 0;
  if (!(bar === this.ki_1)) {
    this.ki_1 = bar;
    RaveLog_getInstance().pe('RaveGenre', fmt('takt %d/8 frase %d | %s | sub %+.1f dB (treff %+.1f) diskant %+.1f dB build %.0f%% grit %.2f snare/s %.1f klar=%b', [barInPhrase, phrase, partName, subRel, subHitRel, airTrend, build * 100.0, this.ig_1, this.pg_1, this.wh_1]));
  }
  var boost = this.gi_1;
  var tmp_26;
  switch (this.vf_1.g1_1) {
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
      switch (this.wf_1.g1_1) {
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
  var rate = target > this.hi_1 && this.vf_1.equals(SongPart_DROP_getInstance()) ? 0.05 : 0.6;
  var tmp_28 = this;
  var tmp_29 = this.hi_1;
  var tmp_30 = target - this.hi_1;
  // Inline function 'kotlin.math.exp' call
  var x_3 = -dt / rate;
  tmp_28.hi_1 = tmp_29 + tmp_30 * (1.0 - Math.exp(x_3));
  var tmp_31;
  if (this.vf_1.equals(SongPart_DROP_getInstance())) {
    // Inline function 'kotlin.math.abs' call
    var x_4 = target - this.hi_1;
    tmp_31 = Math.abs(x_4) < 0.001;
  } else {
    tmp_31 = false;
  }
  if (tmp_31)
    this.hi_1 = target;
  return this.hi_1;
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
  this.yj_1 = label;
  this.zj_1 = shake;
  this.ak_1 = strobe;
  this.bk_1 = spike;
  this.ck_1 = particles;
  this.dk_1 = screech;
}
function HardSubDetector() {
  this.ek_1 = HardSub_RAW_getInstance();
  this.fk_1 = new Long(0, 0);
  this.gk_1 = new Float32Array(12);
  this.hk_1 = 0;
  this.ik_1 = 0;
  this.jk_1 = new Long(0, 0);
  this.kk_1 = 0.0;
  this.lk_1 = 0.0;
  this.mk_1 = 0.0;
  this.nk_1 = new Long(0, 0);
  this.ok_1 = HardSub_RAW_getInstance();
  this.pk_1 = new Long(0, 0);
  this.qk_1 = false;
  this.rk_1 = null;
}
protoOf(HardSubDetector).sk = function () {
  this.hk_1 = 0;
  this.ik_1 = 0;
  this.kk_1 = 0.0;
  this.lk_1 = 0.0;
  this.qk_1 = false;
  this.rk_1 = null;
};
protoOf(HardSubDetector).te = function (f, now) {
  var tmp;
  if (equalsLong(this.nk_1, new Long(0, 0))) {
    tmp = 0.0;
  } else {
    // Inline function 'kotlin.Long.div' call
    var this_0 = subtract(now, this.nk_1);
    var tmp$ret$0 = toNumber(this_0) / 1000.0;
    tmp = coerceIn_0(tmp$ret$0, 0.0, 0.2);
  }
  var dt = tmp;
  this.nk_1 = now;
  // Inline function 'kotlin.math.exp' call
  var x = -dt / 8.0;
  var d = Math.exp(x);
  this.kk_1 = this.kk_1 * d + f.yb_1 * (1.0 - d);
  this.lk_1 = this.lk_1 * d + f.ec_1 * (1.0 - d);
  this.mk_1 = this.mk_1 * d + f.pc_1 * (1.0 - d);
  if (f.zb_1 > 0.0 && compare(subtract(now, this.jk_1), new Long(1000, 0)) >= 0) {
    this.jk_1 = now;
    this.gk_1[this.ik_1] = f.zb_1;
    this.ik_1 = (this.ik_1 + 1 | 0) % this.gk_1.length | 0;
    var tmp_0 = this;
    var tmp0 = this.hk_1 + 1 | 0;
    // Inline function 'kotlin.comparisons.minOf' call
    var b = this.gk_1.length;
    tmp_0.hk_1 = Math.min(tmp0, b);
  }
  if (!(this.rk_1 == null))
    return this.ek_1;
  if (this.hk_1 < 5)
    return this.ek_1;
  var bpm = sorted(copyOf_1(this.gk_1, this.hk_1)).n(this.hk_1 / 2 | 0);
  var guess = bpm >= 222.0 ? HardSub_FRENCHCORE_getInstance() : bpm >= 188.0 ? HardSub_UPTEMPO_getInstance() : bpm >= 162.0 ? HardSub_HARDCORE_getInstance() : this.mk_1 > 0.5 && this.kk_1 < 0.35 ? HardSub_EUPHORIC_getInstance() : this.kk_1 > 0.22 || this.lk_1 > 0.08 ? HardSub_RAW_getInstance() : HardSub_EUPHORIC_getInstance();
  if (!guess.equals(this.ok_1)) {
    this.ok_1 = guess;
    this.pk_1 = now;
  }
  var needed = this.qk_1 ? new Long(40000, 0) : new Long(12000, 0);
  if (!this.ok_1.equals(this.ek_1) && compare(subtract(now, this.pk_1), needed) >= 0 || (!this.qk_1 && this.ok_1.equals(this.ek_1) && compare(subtract(now, this.pk_1), new Long(12000, 0)) >= 0)) {
    this.qk_1 = true;
    if (this.ok_1.equals(this.ek_1))
      return this.ek_1;
    this.ek_1 = this.ok_1;
    this.fk_1 = now;
    RaveLog_getInstance().pe('RaveGenre', fmt('undersjanger \u2192 ' + this.ek_1.yj_1 + ' (bpm=%.0f grit=%.2f screech=%.2f)', [bpm, this.kk_1, this.lk_1]));
  }
  return this.ek_1;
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
  this.pb_1 = bass;
  this.qb_1 = kick;
  this.rb_1 = highs;
  this.sb_1 = energy;
  this.tb_1 = burst;
  this.ub_1 = build;
  this.vb_1 = spectrum;
  this.wb_1 = highMotion;
  this.xb_1 = heavy;
  this.yb_1 = grit;
  this.zb_1 = bpm;
  this.ac_1 = snare;
  this.bc_1 = crash;
  this.cc_1 = sub;
  this.dc_1 = level;
  this.ec_1 = screech;
  this.fc_1 = bassLevel;
  this.gc_1 = air;
  this.hc_1 = subLevel;
  this.ic_1 = presence;
  this.jc_1 = beat;
  this.kc_1 = beatAt;
  this.lc_1 = beatPeriod;
  this.mc_1 = beatConfidence;
  this.nc_1 = noise;
  this.oc_1 = centroid;
  this.pc_1 = offbeat;
  this.qc_1 = vocal;
  this.rc_1 = vocalHit;
  this.sc_1 = gritFx;
  this.tc_1 = heavyFx;
}
protoOf(HardstyleFrame).tk = function (bass, kick, highs, energy, burst, build, spectrum, highMotion, heavy, grit, bpm, snare, crash, sub, level, screech, bassLevel, air, subLevel, presence, beat, beatAt, beatPeriod, beatConfidence, noise, centroid, offbeat, vocal, vocalHit, gritFx, heavyFx) {
  return new HardstyleFrame(bass, kick, highs, energy, burst, build, spectrum, highMotion, heavy, grit, bpm, snare, crash, sub, level, screech, bassLevel, air, subLevel, presence, beat, beatAt, beatPeriod, beatConfidence, noise, centroid, offbeat, vocal, vocalHit, gritFx, heavyFx);
};
protoOf(HardstyleFrame).hd = function (bass, kick, highs, energy, burst, build, spectrum, highMotion, heavy, grit, bpm, snare, crash, sub, level, screech, bassLevel, air, subLevel, presence, beat, beatAt, beatPeriod, beatConfidence, noise, centroid, offbeat, vocal, vocalHit, gritFx, heavyFx, $super) {
  bass = bass === VOID ? this.pb_1 : bass;
  kick = kick === VOID ? this.qb_1 : kick;
  highs = highs === VOID ? this.rb_1 : highs;
  energy = energy === VOID ? this.sb_1 : energy;
  burst = burst === VOID ? this.tb_1 : burst;
  build = build === VOID ? this.ub_1 : build;
  spectrum = spectrum === VOID ? this.vb_1 : spectrum;
  highMotion = highMotion === VOID ? this.wb_1 : highMotion;
  heavy = heavy === VOID ? this.xb_1 : heavy;
  grit = grit === VOID ? this.yb_1 : grit;
  bpm = bpm === VOID ? this.zb_1 : bpm;
  snare = snare === VOID ? this.ac_1 : snare;
  crash = crash === VOID ? this.bc_1 : crash;
  sub = sub === VOID ? this.cc_1 : sub;
  level = level === VOID ? this.dc_1 : level;
  screech = screech === VOID ? this.ec_1 : screech;
  bassLevel = bassLevel === VOID ? this.fc_1 : bassLevel;
  air = air === VOID ? this.gc_1 : air;
  subLevel = subLevel === VOID ? this.hc_1 : subLevel;
  presence = presence === VOID ? this.ic_1 : presence;
  beat = beat === VOID ? this.jc_1 : beat;
  beatAt = beatAt === VOID ? this.kc_1 : beatAt;
  beatPeriod = beatPeriod === VOID ? this.lc_1 : beatPeriod;
  beatConfidence = beatConfidence === VOID ? this.mc_1 : beatConfidence;
  noise = noise === VOID ? this.nc_1 : noise;
  centroid = centroid === VOID ? this.oc_1 : centroid;
  offbeat = offbeat === VOID ? this.pc_1 : offbeat;
  vocal = vocal === VOID ? this.qc_1 : vocal;
  vocalHit = vocalHit === VOID ? this.rc_1 : vocalHit;
  gritFx = gritFx === VOID ? this.sc_1 : gritFx;
  heavyFx = heavyFx === VOID ? this.tc_1 : heavyFx;
  return $super === VOID ? this.tk(bass, kick, highs, energy, burst, build, spectrum, highMotion, heavy, grit, bpm, snare, crash, sub, level, screech, bassLevel, air, subLevel, presence, beat, beatAt, beatPeriod, beatConfidence, noise, centroid, offbeat, vocal, vocalHit, gritFx, heavyFx) : $super.tk.call(this, bass, kick, highs, energy, burst, build, spectrum, highMotion, heavy, grit, bpm, snare, crash, sub, level, screech, bassLevel, air, subLevel, presence, beat, beatAt, beatPeriod, beatConfidence, noise, centroid, offbeat, vocal, vocalHit, gritFx, heavyFx);
};
protoOf(HardstyleFrame).toString = function () {
  return 'HardstyleFrame(bass=' + this.pb_1 + ', kick=' + this.qb_1 + ', highs=' + this.rb_1 + ', energy=' + this.sb_1 + ', burst=' + this.tb_1 + ', build=' + this.ub_1 + ', spectrum=' + toString_1(this.vb_1) + ', highMotion=' + this.wb_1 + ', heavy=' + this.xb_1 + ', grit=' + this.yb_1 + ', bpm=' + this.zb_1 + ', snare=' + this.ac_1 + ', crash=' + this.bc_1 + ', sub=' + this.cc_1 + ', level=' + this.dc_1 + ', screech=' + this.ec_1 + ', bassLevel=' + this.fc_1 + ', air=' + this.gc_1 + ', subLevel=' + this.hc_1 + ', presence=' + this.ic_1 + ', beat=' + this.jc_1 + ', beatAt=' + this.kc_1.toString() + ', beatPeriod=' + this.lc_1 + ', beatConfidence=' + this.mc_1 + ', noise=' + this.nc_1 + ', centroid=' + this.oc_1 + ', offbeat=' + this.pc_1 + ', vocal=' + this.qc_1 + ', vocalHit=' + this.rc_1 + ', gritFx=' + this.sc_1 + ', heavyFx=' + this.tc_1 + ')';
};
protoOf(HardstyleFrame).hashCode = function () {
  var result = getNumberHashCode(this.pb_1);
  result = imul_0(result, 31) + getNumberHashCode(this.qb_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.rb_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.sb_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.tb_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.ub_1) | 0;
  result = imul_0(result, 31) + hashCode_0(this.vb_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.wb_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.xb_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.yb_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.zb_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.ac_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.bc_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.cc_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.dc_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.ec_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.fc_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.gc_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.hc_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.ic_1) | 0;
  result = imul_0(result, 31) + this.jc_1 | 0;
  result = imul_0(result, 31) + this.kc_1.hashCode() | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.lc_1) | 0;
  result = imul_0(result, 31) + this.mc_1 | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.nc_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.oc_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.pc_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.qc_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.rc_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.sc_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.tc_1) | 0;
  return result;
};
protoOf(HardstyleFrame).equals = function (other) {
  if (this === other)
    return true;
  if (!(other instanceof HardstyleFrame))
    return false;
  if (!equals(this.pb_1, other.pb_1))
    return false;
  if (!equals(this.qb_1, other.qb_1))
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
  if (!equals(this.yb_1, other.yb_1))
    return false;
  if (!equals(this.zb_1, other.zb_1))
    return false;
  if (!equals(this.ac_1, other.ac_1))
    return false;
  if (!equals(this.bc_1, other.bc_1))
    return false;
  if (!equals(this.cc_1, other.cc_1))
    return false;
  if (!equals(this.dc_1, other.dc_1))
    return false;
  if (!equals(this.ec_1, other.ec_1))
    return false;
  if (!equals(this.fc_1, other.fc_1))
    return false;
  if (!equals(this.gc_1, other.gc_1))
    return false;
  if (!equals(this.hc_1, other.hc_1))
    return false;
  if (!equals(this.ic_1, other.ic_1))
    return false;
  if (!(this.jc_1 === other.jc_1))
    return false;
  if (!equalsLong(this.kc_1, other.kc_1))
    return false;
  if (!equals(this.lc_1, other.lc_1))
    return false;
  if (!(this.mc_1 === other.mc_1))
    return false;
  if (!equals(this.nc_1, other.nc_1))
    return false;
  if (!equals(this.oc_1, other.oc_1))
    return false;
  if (!equals(this.pc_1, other.pc_1))
    return false;
  if (!equals(this.qc_1, other.qc_1))
    return false;
  if (!equals(this.rc_1, other.rc_1))
    return false;
  if (!equals(this.sc_1, other.sc_1))
    return false;
  if (!equals(this.tc_1, other.tc_1))
    return false;
  return true;
};
function forEffects(_this__u8e3s4) {
  var tmp0_grit = _this__u8e3s4.sc_1;
  var tmp1_heavy = _this__u8e3s4.tc_1;
  return _this__u8e3s4.hd(VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, tmp1_heavy, tmp0_grit);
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
  this.uk_1 = new HardstyleSpectrum();
  this.vk_1 = new DisplaySpectrum();
  this.wk_1 = 8.0;
  this.xk_1 = 0.0;
  this.yk_1 = 0.0;
  this.zk_1 = new Long(0, 0);
  this.al_1 = new Long(-1000, -1);
  this.bl_1 = new Long(-5000, -1);
  this.cl_1 = 0.0;
  this.dl_1 = 0.0;
  this.el_1 = 0.0;
  this.fl_1 = 0.0;
  this.gl_1 = 0.0;
  this.hl_1 = new Long(-1000, -1);
  this.il_1 = 0.0;
  this.jl_1 = 0.0;
  this.kl_1 = new Long(-1000, -1);
  this.ll_1 = 0.0;
  this.ml_1 = 0.0;
  this.nl_1 = 0.0;
  this.ol_1 = 0.0;
  this.pl_1 = false;
  this.ql_1 = 0.0;
  this.rl_1 = 0.0;
  this.sl_1 = 0.0;
  this.tl_1 = new Long(-1000, -1);
  this.ul_1 = new BeatTracker();
  this.vl_1 = 0.0;
  this.wl_1 = new Long(-1000, -1);
  this.xl_1 = new HardstyleFrame();
}
protoOf(HardstyleAudio).yl = function (into) {
  var tmp0 = this.vk_1.bb_1;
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
  return this.vk_1.cb_1;
};
protoOf(HardstyleAudio).jb = function () {
  this.uk_1.jb();
  this.vk_1.jb();
  this.wk_1 = 8.0;
  this.xk_1 = 0.0;
  this.yk_1 = 0.0;
  this.zk_1 = new Long(0, 0);
  this.al_1 = new Long(-1000, -1);
  this.bl_1 = new Long(-5000, -1);
  this.cl_1 = 0.0;
  this.dl_1 = 0.0;
  this.el_1 = 0.0;
  this.rl_1 = 0.0;
  this.sl_1 = 0.0;
  this.tl_1 = new Long(-1000, -1);
  this.fl_1 = 0.0;
  this.gl_1 = 0.0;
  this.hl_1 = new Long(-1000, -1);
  this.il_1 = 0.0;
  this.jl_1 = 0.0;
  this.kl_1 = new Long(-1000, -1);
  this.ll_1 = 0.0;
  this.ml_1 = 0.0;
  this.nl_1 = 0.0;
  this.ol_1 = 0.0;
  this.ql_1 = 0.0;
  this.ul_1.jb();
  this.vl_1 = 0.0;
  this.wl_1 = new Long(-1000, -1);
  this.xl_1 = new HardstyleFrame();
};
protoOf(HardstyleAudio).qm = function (fft, sampleRate, now) {
  if (sampleRate <= 0 || fft.length < 4)
    return new HardstyleFrame();
  this.vk_1.kb(fft, sampleRate);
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
      if (rangeUntil(30.0, 90.0).f9(hz)) {
        low = low + magnitude;
        nl = nl + 1 | 0;
      } else if (rangeUntil(90.0, 250.0).f9(hz)) {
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
  if (equalsLong(this.zk_1, new Long(0, 0))) {
    tmp_11 = 0.016;
  } else {
    // Inline function 'kotlin.Long.div' call
    var this_0 = subtract(now, this.zk_1);
    var tmp$ret$14 = toNumber(this_0) / 1000.0;
    tmp_11 = coerceIn_0(tmp$ret$14, 0.001, 0.2);
  }
  var dt = tmp_11;
  this.zk_1 = now;
  var tmp_12 = this;
  var tmp_13 = this.wk_1;
  // Inline function 'kotlin.math.exp' call
  var x_2 = -dt / 3.0;
  // Inline function 'kotlin.math.max' call
  var b_9 = tmp_13 * Math.exp(x_2);
  // Inline function 'kotlin.math.max' call
  var b_10 = Math.max(value, b_9);
  tmp_12.wk_1 = Math.max(8.0, b_10);
  var tmp_14 = this;
  var tmp_15;
  if (value > this.ml_1) {
    var tmp_16 = this.ml_1;
    var tmp_17 = value - this.ml_1;
    // Inline function 'kotlin.math.exp' call
    var x_3 = -dt / 2.0;
    tmp_15 = tmp_16 + tmp_17 * (1.0 - Math.exp(x_3));
  } else {
    var tmp_18 = this.ml_1;
    // Inline function 'kotlin.math.exp' call
    var x_4 = -dt / 25.0;
    tmp_15 = tmp_18 * Math.exp(x_4);
  }
  tmp_14.ml_1 = tmp_15;
  var tmp0_1 = this.wk_1;
  // Inline function 'kotlin.math.max' call
  var b_11 = this.ml_1 * 0.55;
  var reference = Math.max(tmp0_1, b_11);
  var norm = value < 2.0 || value < this.ml_1 * 0.1 ? 0.0 : coerceIn_0(value / (reference * 1.3), 0.0, 1.0);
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
  var onset = value > 3.0 && value > this.yk_1 * 1.12 && value > this.xk_1 * 1.15 && compare(subtract(now, this.al_1), new Long(120, 0)) >= 0;
  if (onset) {
    var gap = toNumber(subtract(now, this.al_1));
    if (250.0 <= gap ? gap <= 1500.0 : false)
      this.el_1 = this.el_1 === 0.0 ? gap : this.el_1 * 0.85 + gap * 0.15;
    this.al_1 = now;
  }
  var snareOnset = snareBand > 3.0 && snareBand > this.fl_1 * 1.45 && snareBand > this.gl_1 * 1.15 && compare(subtract(now, this.hl_1), new Long(90, 0)) >= 0;
  if (snareOnset)
    this.hl_1 = now;
  var vocalOnset = voice > 2.5 && tonality > 0.35 && voice > this.rl_1 * 1.3 && voice > this.sl_1 * 1.12 && !onset && !snareOnset && compare(subtract(now, this.al_1), new Long(80, 0)) > 0 && this.xl_1.ec_1 < 0.3 && compare(subtract(now, this.tl_1), new Long(180, 0)) >= 0;
  if (vocalOnset)
    this.tl_1 = now;
  var crashOnset = air > 2.0 && air > this.il_1 * 1.8 && air > this.jl_1 * 1.3 && compare(subtract(now, this.kl_1), new Long(400, 0)) >= 0;
  if (crashOnset)
    this.kl_1 = now;
  // Inline function 'kotlin.math.max' call
  var b_12 = value - this.yk_1;
  var flux = Math.max(0.0, b_12);
  var tmp_20;
  var tmp_21;
  if (value > 3.0) {
    // Inline function 'kotlin.math.max' call
    var b_13 = this.vl_1 * 1.6;
    tmp_21 = flux > Math.max(1.5, b_13);
  } else {
    tmp_21 = false;
  }
  if (tmp_21) {
    tmp_20 = compare(subtract(now, this.wl_1), new Long(100, 0)) >= 0;
  } else {
    tmp_20 = false;
  }
  var candidate = tmp_20;
  if (candidate)
    this.wl_1 = now;
  this.vl_1 = this.vl_1 * 0.9 + flux * 0.1;
  if (onset && this.ul_1.jm_1 > 0.0 && compare(this.ul_1.km_1, new Long(0, 0)) > 0 && this.ul_1.mm_1 >= 3) {
    var phase = toNumber(modulo(subtract(now, this.ul_1.km_1), numberToLong(this.ul_1.jm_1))) / this.ul_1.jm_1;
    var off = (0.4 <= phase ? phase <= 0.6 : false) ? 1.0 : 0.0;
    this.ql_1 = this.ql_1 * 0.92 + off * 0.08;
  }
  var beat = this.ul_1.rm(now, candidate || onset, norm > 0.3, norm > 0.55);
  var burst = onset && norm > 0.55 && this.xl_1.sb_1 < 0.35 && compare(subtract(now, this.bl_1), new Long(1800, 0)) >= 0;
  if (burst)
    this.bl_1 = now;
  this.cl_1 = accept$smooth(dt, this.cl_1, value, 0.3);
  this.dl_1 = this.dl_1 === 0.0 ? value : accept$smooth(dt, this.dl_1, value, 12.0);
  var bassPresent = this.ml_1 > 0.0 ? coerceIn_0((value / this.ml_1 - 0.45) / 0.3, 0.0, 1.0) : 0.0;
  var tmp_22 = mid;
  // Inline function 'kotlin.math.max' call
  var ratio = tmp_22 / Math.max(value, 12.0);
  var level = coerceIn_0(value / 20.0, 0.0, 1.0) * bassPresent;
  var gritNow = coerceIn_0((ratio - 0.35) / 0.5, 0.0, 1.0) * level;
  var gritFxNow = this.pl_1 ? gritNow : coerceIn_0((ratio - 0.14) / 0.16, 0.0, 1.0) * level;
  var tmp0_2 = this.al_1;
  // Inline function 'kotlin.math.max' call
  var b_14 = this.ul_1.km_1;
  var anchor = compare(tmp0_2, b_14) >= 0 ? tmp0_2 : b_14;
  var sinceKick = subtract(now, anchor);
  var grit = accept$held(sinceKick, dt, gritNow, this.nl_1);
  this.nl_1 = grit;
  var gritFx = accept$held(sinceKick, dt, gritFxNow, this.ol_1);
  this.ol_1 = gritFx;
  var tmp_23 = this.cl_1;
  // Inline function 'kotlin.math.max' call
  var b_15 = this.dl_1;
  var tmp$ret$26 = Math.max(4.0, b_15);
  var lift = coerceIn_0((tmp_23 / tmp$ret$26 - 1.0) / 0.8, 0.0, 1.0);
  var loudRel = this.ml_1 > 0.0 ? coerceIn_0((this.cl_1 / this.ml_1 - 0.45) / 0.45, 0.0, 1.0) : 0.0;
  var heavyTarget = accept$heavyFrom(norm, lift, loudRel, grit);
  var heavyFxTarget = accept$heavyFrom(norm, lift, loudRel, gritFx);
  var tmp_24 = this;
  var tmp_25 = accept$smooth(dt, this.xl_1.pb_1, norm, norm > this.xl_1.pb_1 ? 0.025 : 0.18);
  var tmp_26;
  if (beat) {
    tmp_26 = this.ul_1.sm() ? 0.85 : 1.0;
  } else if (onset) {
    var tmp_27 = this.xl_1.qb_1;
    // Inline function 'kotlin.math.exp' call
    var x_6 = -dt / 0.085;
    // Inline function 'kotlin.math.max' call
    var b_16 = tmp_27 * Math.exp(x_6);
    tmp_26 = Math.max(0.7, b_16);
  } else {
    var tmp_28 = this.xl_1.qb_1;
    // Inline function 'kotlin.math.exp' call
    var x_7 = -dt / 0.085;
    tmp_26 = tmp_28 * Math.exp(x_7);
  }
  var tmp_29 = tmp_26;
  var tmp_30 = this.xl_1.rb_1;
  var tmp_31 = high;
  // Inline function 'kotlin.math.max' call
  var b_17 = this.wk_1;
  var tmp$ret$30 = Math.max(8.0, b_17);
  var tmp_32 = accept$smooth(dt, tmp_30, coerceIn_0(tmp_31 / tmp$ret$30, 0.0, 1.0), 0.08);
  var tmp_33 = accept$smooth(dt, this.xl_1.sb_1, norm, 0.8);
  var tmp_34;
  if (burst) {
    tmp_34 = 1.0;
  } else {
    var tmp_35 = this.xl_1.tb_1;
    // Inline function 'kotlin.math.exp' call
    var x_8 = -dt / 0.35;
    tmp_34 = tmp_35 * Math.exp(x_8);
  }
  var tmp_36 = tmp_34;
  var tmp_37 = accept$smooth(dt, this.xl_1.ub_1, burst || this.xl_1.tb_1 > 0.1 ? 0.0 : coerceIn_0((norm - this.xl_1.sb_1) / 0.35, 0.0, 1.0), 0.3);
  var tmp_38 = this.uk_1.tm(fft, sampleRate, dt);
  var tmp_39 = this.uk_1.em_1;
  var tmp_40 = accept$smooth(dt, this.xl_1.xb_1, heavyTarget, heavyTarget > this.xl_1.xb_1 ? 0.02 : 0.5);
  var tmp_41 = accept$smooth(dt, this.xl_1.yb_1, grit, grit > this.xl_1.yb_1 ? 0.02 : 0.25);
  var tmp_42 = this.ul_1.jm_1 > 0.0 ? 60000.0 / this.ul_1.jm_1 : 0.0;
  var tmp_43;
  if (snareOnset) {
    tmp_43 = 1.0;
  } else {
    var tmp_44 = this.xl_1.ac_1;
    // Inline function 'kotlin.math.exp' call
    var x_9 = -dt / 0.09;
    tmp_43 = tmp_44 * Math.exp(x_9);
  }
  var tmp_45 = tmp_43;
  var tmp_46;
  if (crashOnset) {
    tmp_46 = 1.0;
  } else {
    var tmp_47 = this.xl_1.bc_1;
    // Inline function 'kotlin.math.exp' call
    var x_10 = -dt / 0.18;
    tmp_46 = tmp_47 * Math.exp(x_10);
  }
  var tmp_48 = tmp_46;
  var tmp_49 = this.xl_1.cc_1;
  var tmp_50;
  if (value > 3.0) {
    var tmp_51 = low;
    // Inline function 'kotlin.math.max' call
    var b_18 = low + bass;
    var tmp$ret$34 = Math.max(1.0, b_18);
    tmp_50 = coerceIn_0(tmp_51 / tmp$ret$34, 0.0, 1.0);
  } else {
    tmp_50 = this.xl_1.cc_1;
  }
  var tmp_52 = accept$smooth(dt, tmp_49, tmp_50, 0.4);
  var tmp_53 = value + mid;
  // Inline function 'kotlin.run' call
  var target = scr > 3.0 && this.ll_1 > 0.0 ? coerceIn_0((scr / this.ll_1 - 1.5) / 1.2, 0.0, 1.0) : 0.0;
  var tmp_54 = accept$smooth(dt, this.xl_1.ec_1, target, target > this.xl_1.ec_1 ? 0.12 : 0.3);
  var tmp_55 = air;
  var tmp_56 = low;
  var tmp_57 = scr;
  var tmp_58 = this.ul_1.pm_1;
  var tmp_59 = this.ul_1.km_1;
  var tmp_60 = this.ul_1.jm_1;
  var tmp_61 = this.ul_1.mm_1;
  var tmp_62 = accept$smooth(dt, this.xl_1.nc_1, noise, 0.3);
  var tmp_63 = accept$smooth(dt, this.xl_1.oc_1, centroid, 0.3);
  var tmp_64 = this.ql_1;
  // Inline function 'kotlin.run' call
  var target_0 = voice > 2.0 && this.rl_1 > 0.0 ? coerceIn_0((voice / this.rl_1 - 1.0) / 0.6, 0.0, 1.0) * coerceIn_0((tonality - 0.25) / 0.35, 0.0, 1.0) * (1.0 - this.xl_1.ec_1) : 0.0;
  var tmp_65 = accept$smooth(dt, this.xl_1.qc_1, target_0, target_0 > this.xl_1.qc_1 ? 0.08 : 0.4);
  var tmp_66;
  if (vocalOnset) {
    tmp_66 = 1.0;
  } else {
    var tmp_67 = this.xl_1.rc_1;
    // Inline function 'kotlin.math.exp' call
    var x_11 = -dt / 0.3;
    tmp_66 = tmp_67 * Math.exp(x_11);
  }
  tmp_24.xl_1 = new HardstyleFrame(tmp_25, tmp_29, tmp_32, tmp_33, tmp_36, tmp_37, tmp_38, tmp_39, tmp_40, tmp_41, tmp_42, tmp_45, tmp_48, tmp_52, tmp_53, tmp_54, value, tmp_55, tmp_56, tmp_57, tmp_58, tmp_59, tmp_60, tmp_61, tmp_62, tmp_63, tmp_64, tmp_65, tmp_66, accept$smooth(dt, this.xl_1.sc_1, gritFx, gritFx > this.xl_1.sc_1 ? 0.02 : 0.25), accept$smooth(dt, this.xl_1.tc_1, heavyFxTarget, heavyFxTarget > this.xl_1.tc_1 ? 0.02 : 0.5));
  this.xk_1 = accept$smooth(dt, this.xk_1, value, 0.5);
  this.yk_1 = value;
  this.rl_1 = this.rl_1 === 0.0 ? voice : accept$smooth(dt, this.rl_1, voice, 8.0);
  this.sl_1 = voice;
  this.ll_1 = this.ll_1 === 0.0 ? scr : accept$smooth(dt, this.ll_1, scr, 6.0);
  this.fl_1 = accept$smooth(dt, this.fl_1, snareBand, 0.6);
  this.gl_1 = snareBand;
  this.il_1 = accept$smooth(dt, this.il_1, air, 0.8);
  this.jl_1 = air;
  return this.xl_1;
};
function addOnset($this, now) {
  $this.fm_1[$this.hm_1] = now;
  $this.hm_1 = ($this.hm_1 + 1 | 0) % $this.fm_1.length | 0;
  var tmp = $this;
  var tmp0 = $this.gm_1 + 1 | 0;
  // Inline function 'kotlin.comparisons.minOf' call
  var b = $this.fm_1.length;
  tmp.gm_1 = Math.min(tmp0, b);
  fill_0($this.im_1, 0.0);
  var inductionVariable = 0;
  var last = $this.gm_1;
  if (inductionVariable < last)
    $l$loop: do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var a = $this.fm_1[i];
      if (compare(subtract(now, a), new Long(6000, 0)) > 0)
        continue $l$loop;
      var inductionVariable_0 = 0;
      var last_0 = $this.gm_1;
      if (inductionVariable_0 < last_0)
        $l$loop_0: do {
          var j = inductionVariable_0;
          inductionVariable_0 = inductionVariable_0 + 1 | 0;
          var d = toNumber(subtract($this.fm_1[j], a));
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
              var _array__4zh2yp = $this.im_1;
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
  var last_1 = $this.im_1.length - 1 | 0;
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
  if ($this.om_1 > 0.0 && best >= 0) {
    // Inline function 'kotlin.math.roundToInt' call
    var this_0 = ($this.om_1 - 245.0) / 10.0;
    var tmp$ret$1 = roundToInt(this_0);
    var hb = coerceIn_1(tmp$ret$1, 0, $this.im_1.length - 1 | 0);
    var hBest = -1;
    var hScore = 0.0;
    var inductionVariable_3 = hb - 2 | 0;
    var last_2 = hb + 2 | 0;
    if (inductionVariable_3 <= last_2)
      do {
        var b_1 = inductionVariable_3;
        inductionVariable_3 = inductionVariable_3 + 1 | 0;
        if ((0 <= b_1 ? b_1 <= ($this.im_1.length - 1 | 0) : false) && addOnset$score($this, b_1) > hScore) {
          hScore = addOnset$score($this, b_1);
          hBest = b_1;
        }
      }
       while (!(b_1 === last_2));
    if (hBest >= 0 && $this.gm_1 >= 6 && hScore >= 2.5 && hScore >= bestScore * 0.3) {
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
      if (double < $this.im_1.length && $this.im_1[double] >= $this.im_1[best] * 0.5)
        best = double;
    }
    var estimate = 245.0 + best * 10.0;
    $this.jm_1 = $this.jm_1 === 0.0 ? estimate : $this.jm_1 * 0.8 + estimate * 0.2;
  }
}
function addOnset$score(this$0, b) {
  var tmp = this$0.im_1[b];
  var tmp0 = this$0.im_1;
  // Inline function 'kotlin.collections.getOrElse' call
  var index = b - 1 | 0;
  var tmp_0;
  if (0 <= index ? index <= (tmp0.length - 1 | 0) : false) {
    tmp_0 = tmp0[index];
  } else {
    tmp_0 = 0.0;
  }
  var tmp_1 = tmp_0;
  var tmp0_0 = this$0.im_1;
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
  this.fm_1 = longArray(48);
  this.gm_1 = 0;
  this.hm_1 = 0;
  this.im_1 = new Float32Array(29);
  this.jm_1 = 0.0;
  this.km_1 = new Long(0, 0);
  this.lm_1 = new Long(0, 0);
  this.mm_1 = 0;
  this.nm_1 = 0;
  this.om_1 = 0.0;
  this.pm_1 = 0;
}
protoOf(BeatTracker).sm = function () {
  return this.nm_1 > 2;
};
protoOf(BeatTracker).jb = function () {
  this.gm_1 = 0;
  this.hm_1 = 0;
  this.jm_1 = 0.0;
  this.km_1 = new Long(0, 0);
  this.lm_1 = new Long(0, 0);
  this.mm_1 = 0;
  this.nm_1 = 0;
  this.pm_1 = 0;
};
protoOf(BeatTracker).rm = function (now, onset, bassPresent, strongBass) {
  var beat = false;
  if (onset) {
    addOnset(this, now);
    this.lm_1 = now;
    if (this.jm_1 > 0.0 && compare(this.km_1, new Long(0, 0)) > 0) {
      var since = toNumber(subtract(now, this.km_1));
      var err = (since + this.jm_1 / 2.0) % this.jm_1 - this.jm_1 / 2.0;
      // Inline function 'kotlin.math.abs' call
      if (Math.abs(err) < this.jm_1 * 0.22) {
        if (since > this.jm_1 * 0.5) {
          beat = true;
          var tmp = this;
          // Inline function 'kotlin.comparisons.minOf' call
          var a = this.mm_1 + 1 | 0;
          tmp.mm_1 = Math.min(a, 8);
          this.nm_1 = 0;
        }
        this.km_1 = now;
      } else {
        if (this.mm_1 < 2) {
          beat = true;
          this.km_1 = now;
        }
      }
    } else {
      beat = true;
      this.km_1 = now;
    }
  }
  if (!beat && this.jm_1 > 0.0 && compare(this.km_1, new Long(0, 0)) > 0 && this.mm_1 >= 3 && bassPresent && this.nm_1 < (strongBass ? 8 : 2) && toNumber(subtract(now, this.km_1)) >= this.jm_1 - 25.0) {
    beat = true;
    this.km_1 = add(this.km_1, numberToLong(this.jm_1));
    if (!strongBass || (this.nm_1 % 4 | 0) === 0)
      this.mm_1 = this.mm_1 - 1 | 0;
    this.nm_1 = this.nm_1 + 1 | 0;
  }
  if (this.jm_1 > 0.0 && compare(this.km_1, new Long(0, 0)) > 0 && toNumber(subtract(now, this.km_1)) > this.jm_1 * 2.5)
    this.mm_1 = 0;
  if (beat) {
    this.pm_1 = this.pm_1 + 1 | 0;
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
  this.zl_1 = new Float32Array(48);
  this.am_1 = new Float32Array(48);
  this.bm_1 = new Float32Array(48);
  this.cm_1 = 8.0;
  this.dm_1 = 0.0;
  this.em_1 = 0.0;
}
protoOf(HardstyleSpectrum).jb = function () {
  fill_0(this.zl_1, 0.0);
  fill_0(this.am_1, 0.0);
  fill_0(this.bm_1, 0.0);
  this.cm_1 = 8.0;
  this.dm_1 = 0.0;
  this.em_1 = 0.0;
};
protoOf(HardstyleSpectrum).tm = function (fft, sampleRate, dt) {
  var binHz = sampleRate / fft.length;
  var lastBin = (fft.length / 2 | 0) - 1 | 0;
  var inductionVariable = 0;
  var last = this.am_1.length - 1 | 0;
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
      this.am_1[i] = tmp;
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
      var b_3 = this.am_1[i_0] - this.bm_1[i_0];
      positiveFlux = tmp_0 + Math.max(0.0, b_3);
    }
     while (inductionVariable_1 < 48);
  var tmp_1 = this;
  var tmp_2 = positiveFlux / 16.0;
  // Inline function 'kotlin.math.max' call
  var b_4 = this.cm_1;
  var tmp$ret$10 = Math.max(8.0, b_4);
  tmp_1.em_1 = coerceIn_0(tmp_2 / tmp$ret$10 * 3.0, 0.0, 1.0);
  var tmp0_0 = this.am_1;
  // Inline function 'kotlin.collections.copyInto' call
  var destination = this.bm_1;
  var endIndex = tmp0_0.length;
  // Inline function 'kotlin.js.unsafeCast' call
  // Inline function 'kotlin.js.asDynamic' call
  var tmp_3 = tmp0_0;
  // Inline function 'kotlin.js.unsafeCast' call
  // Inline function 'kotlin.js.asDynamic' call
  arrayCopy(tmp_3, destination, 0, 0, endIndex);
  var tmp0_elvis_lhs = maxOrNull(this.am_1);
  var loudest = tmp0_elvis_lhs == null ? 0.0 : tmp0_elvis_lhs;
  var tmp_4 = this;
  var tmp_5;
  if (loudest > this.dm_1) {
    var tmp_6 = this.dm_1;
    var tmp_7 = loudest - this.dm_1;
    // Inline function 'kotlin.math.exp' call
    var x_3 = -dt / 2.0;
    tmp_5 = tmp_6 + tmp_7 * (1.0 - Math.exp(x_3));
  } else {
    var tmp_8 = this.dm_1;
    // Inline function 'kotlin.math.exp' call
    var x_4 = -dt / 25.0;
    tmp_5 = tmp_8 * Math.exp(x_4);
  }
  tmp_4.dm_1 = tmp_5;
  var tmp_9 = this;
  var tmp_10 = this.cm_1;
  // Inline function 'kotlin.math.exp' call
  var x_5 = -dt / 3.0;
  var tmp2 = tmp_10 * Math.exp(x_5);
  // Inline function 'kotlin.comparisons.maxOf' call
  var c = this.dm_1 * 0.55;
  // Inline function 'kotlin.math.max' call
  var b_5 = Math.max(loudest, tmp2, c);
  tmp_9.cm_1 = Math.max(8.0, b_5);
  var inductionVariable_2 = 0;
  var last_0 = this.zl_1.length - 1 | 0;
  if (inductionVariable_2 <= last_0)
    do {
      var i_1 = inductionVariable_2;
      inductionVariable_2 = inductionVariable_2 + 1 | 0;
      // Inline function 'kotlin.math.max' call
      var b_6 = i_1 - 1 | 0;
      var tmp$ret$21 = Math.max(0, b_6);
      var tmp_11 = this.am_1[tmp$ret$21] * 0.15 + this.am_1[i_1] * 0.7;
      var tmp0_1 = get_lastIndex_2(this.am_1);
      // Inline function 'kotlin.math.min' call
      var b_7 = i_1 + 1 | 0;
      var tmp$ret$22 = Math.min(tmp0_1, b_7);
      var neighbor = tmp_11 + this.am_1[tmp$ret$22] * 0.15;
      var ratio = neighbor / this.cm_1;
      // Inline function 'kotlin.math.ln' call
      var x_6 = 1.0 + 3.0 * ratio;
      var tmp_12 = Math.log(x_6);
      // Inline function 'kotlin.math.ln' call
      var tmp$ret$24 = Math.log(5.0);
      var target = coerceIn_0(tmp_12 / tmp$ret$24, 0.0, 1.0);
      var seconds = target > this.zl_1[i_1] ? 0.01 : 0.07;
      var _array__4zh2yp = this.zl_1;
      var tmp_13 = _array__4zh2yp[i_1];
      var tmp_14 = target - this.zl_1[i_1];
      // Inline function 'kotlin.math.exp' call
      var x_7 = -dt / seconds;
      _array__4zh2yp[i_1] = tmp_13 + tmp_14 * (1.0 - Math.exp(x_7));
      if (this.zl_1[i_1] < 1.0E-4) {
        this.zl_1[i_1] = 0.0;
      }
    }
     while (inductionVariable_2 <= last_0);
  return toList(this.zl_1);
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
  $this.an_1 = ($this.an_1 + 1 | 0) % 24 | 0;
  $this.wm_1 = nowMs;
  $this.zm_1 = auto;
}
function KokoHakken() {
  this.um_1 = false;
  this.vm_1 = 0;
  this.wm_1 = new Long(0, -2147483648);
  this.xm_1 = 400.0;
  this.ym_1 = true;
  this.zm_1 = false;
  this.an_1 = -1;
}
protoOf(KokoHakken).bn = function (nowMs, want, kick, bpm) {
  var was = this.um_1;
  this.um_1 = want;
  if (!this.um_1)
    return Unit_instance;
  var beatBpm = bpm <= 0.0 ? 0.0 : bpm < 110.0 ? bpm * 2.0 : bpm > 250.0 ? bpm / 2.0 : bpm;
  var fromBpm = beatBpm > 0.0 ? 60000.0 / beatBpm : 0.0;
  if (fromBpm > 0.0)
    this.xm_1 = coerceIn_0(fromBpm, 240.0, 600.0);
  var sinceStep = equalsLong(this.wm_1, new Long(0, -2147483648)) ? 3.4028235E38 : toNumber(subtract(nowMs, this.wm_1));
  var onset = this.ym_1 && kick >= 0.55;
  if (kick < 0.3)
    this.ym_1 = true;
  if (onset && sinceStep >= 240.0 * 0.8) {
    this.ym_1 = false;
    if (fromBpm <= 0.0 && !this.zm_1 && sinceStep < 600.0 * 1.5) {
      this.xm_1 = coerceIn_0(sinceStep, 240.0, 600.0);
    }
    step(this, nowMs, false);
  } else if (onset && this.zm_1) {
    this.ym_1 = false;
    this.zm_1 = false;
    this.wm_1 = nowMs;
  } else if (!was || sinceStep >= this.xm_1 * 1.05) {
    step(this, nowMs, was);
  }
  var tmp0 = subtract(nowMs, this.wm_1);
  // Inline function 'kotlin.Long.div' call
  var other = this.xm_1;
  var tmp$ret$0 = toNumber(tmp0) / other;
  var phase = coerceIn_0(tmp$ret$0, 0.0, 0.999);
  this.vm_1 = imul_0(this.an_1, 6) + numberToInt(phase * 6) | 0;
};
function KokoInput(now, playing, hardstyle, part, dropConfirmed, buildModel, rawKick, kick, heavy, bpm) {
  this.cn_1 = now;
  this.dn_1 = playing;
  this.en_1 = hardstyle;
  this.fn_1 = part;
  this.gn_1 = dropConfirmed;
  this.hn_1 = buildModel;
  this.in_1 = rawKick;
  this.jn_1 = kick;
  this.kn_1 = heavy;
  this.ln_1 = bpm;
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
  return !$this.nn_1.ra_1.equals(Phase_HIDDEN_getInstance());
}
function isDrop($this, part) {
  return part.equals(SongPart_DROP_getInstance()) || part.equals(SongPart_ANTI_CLIMAX_getInstance());
}
function listen($this, i, dt) {
  if (!i.dn_1) {
    $this.co_1 = new Long(0, 0);
    $this.do_1 = new Long(0, 0);
    return Unit_instance;
  }
  var drop = isDrop($this, i.fn_1);
  $this.co_1 = !i.fn_1.equals(SongPart_BUILDUP_getInstance()) ? new Long(0, 0) : equalsLong($this.co_1, new Long(0, 0)) ? i.cn_1 : $this.co_1;
  $this.do_1 = drop || i.hn_1 < 0.5 ? new Long(0, 0) : equalsLong($this.do_1, new Long(0, 0)) ? i.cn_1 : $this.do_1;
  if (drop)
    $this.eo_1 = i.cn_1;
  if (i.in_1 >= 0.55)
    $this.fo_1 = i.cn_1;
  $this.ho_1 = add($this.ho_1, dt);
  if (i.gn_1) {
    if (equalsLong($this.io_1, new Long(0, 0)) || compare(subtract($this.ho_1, $this.io_1), new Long(8000, 0)) > 0) {
      $this.jo_1 = new Long(0, 0);
      $this.ko_1 = false;
      $this.lo_1 = false;
    }
    $this.io_1 = $this.ho_1;
    $this.jo_1 = add($this.jo_1, dt);
    if (!$this.ko_1 && compare($this.jo_1, new Long(4000, 0)) >= 0) {
      $this.ko_1 = true;
      $this.go_1 = $this.go_1 + 1 | 0;
    }
  }
}
function hisTurn($this, i) {
  return ((i.gn_1 && $this.ko_1 ? $this.go_1 - 1 | 0 : $this.go_1) % 2 | 0) === 0;
}
function show_0($this, i, dt) {
  var now = i.cn_1;
  var drop = isDrop($this, i.fn_1);
  if (!i.dn_1 && !$this.pn_1.equals(Act_HIDDEN_getInstance()) && !$this.pn_1.equals(Act_EXIT_getInstance())) {
    exit($this, now);
  }
  var kickStarts = drop && i.in_1 >= 0.95;
  switch ($this.pn_1.g1_1) {
    case 0:
      var build = compare($this.co_1, new Long(0, 0)) > 0 && compare(subtract(now, $this.co_1), new Long(800, 0)) >= 0 || (compare($this.do_1, new Long(0, 0)) > 0 && compare(subtract(now, $this.do_1), new Long(1000, 0)) >= 0);
      var afterDrop = compare($this.eo_1, new Long(0, 0)) > 0 && compare(subtract(now, $this.eo_1), new Long(3000, 0)) < 0;
      var rested = equalsLong($this.yn_1, new Long(0, 0)) || compare(subtract(now, $this.yn_1), new Long(20000, 0)) >= 0;
      if (i.dn_1 && hisTurn($this, i) && (build && rested && !afterDrop || (i.gn_1 && !$this.lo_1 && compare(subtract(now, $this.fo_1), new Long(1600, 0)) < 0))) {
        $this.qn_1 = $this.mn_1.r8() ? 1 : -1;
        $this.ao_1 = new Long(0, 0);
        $this.sn_1 = $this.bo_1 ? $this.tn_1 : $this.sn_1 % 176;
        $this.bo_1 = false;
        $this.wn_1 = now;
        $this.zn_1 = now;
        go($this, Act_GLIDE_getInstance(), now);
      }

      break;
    case 1:
      if (kickStarts) {
        $this.zn_1 = now;
        $this.tn_1 = $this.sn_1;
        go($this, Act_HAKKEN_getInstance(), now);
      } else if (!drop && compare($this.ao_1, new Long(4000, 0)) >= 0) {
        outro($this, now);
      } else if (compare(subtract(now, $this.zn_1), compare($this.co_1, new Long(0, 0)) > 0 || compare($this.do_1, new Long(0, 0)) > 0 ? new Long(45000, 0) : new Long(25000, 0)) >= 0) {
        exit($this, now);
      }

      break;
    case 2:
      $this.ao_1 = add($this.ao_1, dt);
      $this.zn_1 = now;
      if (!drop) {
        outro($this, now);
      } else {
        var tmp0 = $this.fo_1;
        // Inline function 'kotlin.math.max' call
        var b = $this.vn_1;
        var tmp$ret$0 = compare(tmp0, b) >= 0 ? tmp0 : b;
        if (compare(subtract(now, tmp$ret$0), new Long(1600, 0)) >= 0) {
          go($this, Act_GLIDE_getInstance(), now);
        }
      }

      break;
    case 3:
      if (kickStarts) {
        go($this, Act_HAKKEN_getInstance(), now);
      } else if ($this.sn_1 >= 102)
        if (compare($this.ao_1, new Long(4000, 0)) >= 0 && !drop) {
          $this.bo_1 = true;
          $this.lo_1 = true;
          $this.sn_1 = 176;
          go($this, Act_BOW_getInstance(), now);
        } else {
          go($this, Act_GLIDE_getInstance(), now);
        }

      break;
    case 4:
      var frames = 18;
      var tmp = $this;
      // Inline function 'kotlin.Long.div' call

      var this_0 = subtract(now, $this.vn_1);
      var tmp$ret$1 = toNumber(this_0) / 1000.0;
      tmp.sn_1 = coerceAtMost_0(176 + tmp$ret$1 * 12.5, 194 - 1.0);
      if (compare(subtract(now, $this.vn_1), add(numberToLong(frames * 1000.0 / 12.5), new Long(800, 0))) >= 0) {
        exit($this, now);
      }

      break;
    case 5:
      if (compare(subtract(now, $this.vn_1), new Long(1200, 0)) >= 0) {
        $this.yn_1 = now;
        go($this, Act_HIDDEN_getInstance(), now);
      }

      break;
    default:
      noWhenBranchMatchedException();
      break;
  }
  $this.on_1.bn(now, $this.pn_1.equals(Act_HAKKEN_getInstance()), i.jn_1, i.ln_1);
  var shown = slide($this, subtract(now, $this.wn_1));
  switch ($this.pn_1.g1_1) {
    case 0:
      return 0.0;
    case 5:
      return $this.xn_1 * (1.0 - slide($this, subtract(now, $this.vn_1)));
    default:
      return shown;
  }
}
function outro($this, now) {
  $this.sn_1 = 52;
  go($this, Act_OUTRO_getInstance(), now);
}
function exit($this, now) {
  $this.xn_1 = slide($this, subtract(now, $this.wn_1));
  go($this, Act_EXIT_getInstance(), now);
}
function go($this, next, now) {
  $this.pn_1 = next;
  $this.vn_1 = now;
}
function slide($this, ms) {
  // Inline function 'kotlin.math.pow' call
  var this_0 = 1.0 - coerceIn_0(toNumber(ms) / toNumber(new Long(1200, 0)), 0.0, 1.0);
  return 1.0 - Math.pow(this_0, 3);
}
function visit($this, i) {
  var visibility = $this.nn_1.ab(i.cn_1, i.dn_1, i.kn_1);
  $this.qn_1 = $this.nn_1.xa_1;
  if (i.dn_1 && isDrop($this, i.fn_1) && i.kn_1 >= 0.55)
    $this.mo_1 = i.cn_1;
  $this.on_1.bn(i.cn_1, _get_ordinary__jvbqqx($this) && i.dn_1 && isDrop($this, i.fn_1) && compare($this.mo_1, new Long(0, 0)) > 0 && compare(subtract(i.cn_1, $this.mo_1), new Long(600, 0)) <= 0, i.jn_1, i.ln_1);
  return visibility;
}
function Companion_11() {
  Companion_instance_11 = this;
  this.no_1 = new Long(1200, 0);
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
  firstWaitMs = firstWaitMs === VOID ? Default_getInstance().q8(new Long(30000, 0), new Long(45000, 0)) : firstWaitMs;
  random = random === VOID ? Default_getInstance() : random;
  this.mn_1 = random;
  this.nn_1 = new DancerDirector(firstWaitMs);
  this.on_1 = new KokoHakken();
  this.pn_1 = Act_HIDDEN_getInstance();
  this.qn_1 = 1;
  this.rn_1 = 0.0;
  this.sn_1 = 0.0;
  this.tn_1 = 0.0;
  this.un_1 = new Long(0, 0);
  this.vn_1 = new Long(0, 0);
  this.wn_1 = new Long(0, 0);
  this.xn_1 = 0.0;
  this.yn_1 = new Long(0, 0);
  this.zn_1 = new Long(0, 0);
  this.ao_1 = new Long(0, 0);
  this.bo_1 = false;
  this.co_1 = new Long(0, 0);
  this.do_1 = new Long(0, 0);
  this.eo_1 = new Long(0, 0);
  this.fo_1 = new Long(0, 0);
  this.go_1 = 0;
  this.ho_1 = new Long(1, 0);
  this.io_1 = new Long(0, 0);
  this.jo_1 = new Long(0, 0);
  this.ko_1 = false;
  this.lo_1 = false;
  this.mo_1 = new Long(0, 0);
}
protoOf(KokoShow).oo = function () {
  return !this.pn_1.equals(Act_HIDDEN_getInstance()) || _get_ordinary__jvbqqx(this);
};
protoOf(KokoShow).po = function () {
  return !this.pn_1.equals(Act_HIDDEN_getInstance());
};
protoOf(KokoShow).qo = function () {
  return this.on_1.um_1;
};
protoOf(KokoShow).ro = function () {
  return this.on_1.vm_1;
};
protoOf(KokoShow).so = function () {
  return coerceIn_1(numberToInt(this.sn_1), 0, this.pn_1.equals(Act_OUTRO_getInstance()) ? 101 : 193);
};
protoOf(KokoShow).to = function (i) {
  var dt = equalsLong(this.un_1, new Long(0, 0)) ? new Long(0, 0) : coerceIn(subtract(i.cn_1, this.un_1), new Long(0, 0), new Long(500, 0));
  this.un_1 = i.cn_1;
  listen(this, i, dt);
  var visibility = !this.pn_1.equals(Act_HIDDEN_getInstance()) || (i.en_1 && !_get_ordinary__jvbqqx(this)) ? show_0(this, i, dt) : visit(this, i);
  if (this.oo() && i.dn_1 && !this.on_1.um_1 && !this.pn_1.equals(Act_BOW_getInstance()) && !(this.pn_1.equals(Act_EXIT_getInstance()) && this.bo_1)) {
    var tmp = this;
    var tmp_0 = this.rn_1;
    // Inline function 'kotlin.Long.div' call
    tmp.rn_1 = tmp_0 + toNumber(dt) / 1000.0;
    var tmp_1 = this;
    var tmp_2 = this.sn_1;
    // Inline function 'kotlin.Long.div' call
    tmp_1.sn_1 = tmp_2 + toNumber(dt) / 1000.0 * 12.5;
    var end = this.pn_1.equals(Act_HIDDEN_getInstance()) ? 194 : 176;
    if (this.sn_1 >= end)
      this.sn_1 = coerceIn_0(this.sn_1 - end, 0.0, 10.0);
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
  this.uo_1 = fromHz;
  this.vo_1 = toHz;
  this.wo_1 = span;
  this.xo_1 = attackS;
  this.yo_1 = releaseS;
  this.zo_1 = share;
}
function OrbLayerSpec(slow, smoothPasses, size, restAlpha) {
  this.ap_1 = slow;
  this.bp_1 = smoothPasses;
  this.cp_1 = size;
  this.dp_1 = restAlpha;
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
  this.gp_1 = noiseFloor;
  this.hp_1 = refFloor;
  this.ip_1 = openMinLevel;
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
  return auraSharp(soft, now, crisp, $this.op_1);
}
function forgetSong($this) {
  var inductionVariable = 0;
  var last = $this.lp_1;
  if (inductionVariable < last)
    do {
      var l = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      fill_0($this.cq_1[l], 0.0);
      fill_0($this.dq_1[l], 0.0);
      fill_0($this.eq_1[l], 0.0);
      $this.rq_1[l] = 0.0;
    }
     while (inductionVariable < last);
  var inductionVariable_0 = 0;
  var last_0 = $this.vp_1;
  if (inductionVariable_0 < last_0)
    do {
      var r = inductionVariable_0;
      inductionVariable_0 = inductionVariable_0 + 1 | 0;
      $this.nq_1[r] = $this.mp_1.hp_1;
      $this.oq_1[r] = 0.0;
    }
     while (inductionVariable_0 < last_0);
  $this.sq_1 = 0.0;
  $this.tq_1 = 0.0;
  $this.uq_1 = 0.0;
  $this.wq_1 = 1.0;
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
  var floors = $this.mp_1;
  fill_0($this.pq_1, 0.0);
  if (lastBand < 0) {
    fill_0($this.bq_1, 0.0);
  } else {
    var inductionVariable = 0;
    var last = $this.tp_1;
    if (inductionVariable <= last)
      do {
        var j = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var position = coerceIn_0($this.xp_1[j], 0.0, lastBand);
        var index = numberToInt(position);
        // Inline function 'kotlin.math.min' call
        var a = index + 1 | 0;
        var next = Math.min(a, lastBand);
        var heard = bands[index] + (bands[next] - bands[index]) * (position - index) - floors.gp_1;
        $this.bq_1[j] = heard > 0.0 && isFinite(heard) ? heard : 0.0;
        var tmp = $this.wp_1[j];
        var tmp0 = $this.pq_1[$this.wp_1[j]];
        // Inline function 'kotlin.math.max' call
        var b = $this.bq_1[j];
        var tmp$ret$1 = Math.max(tmp0, b);
        $this.pq_1[tmp] = tmp$ret$1;
      }
       while (!(j === last));
  }
  var total = 0.0;
  var inductionVariable_0 = 0;
  var last_0 = $this.vp_1;
  if (inductionVariable_0 < last_0)
    do {
      var r = inductionVariable_0;
      inductionVariable_0 = inductionVariable_0 + 1 | 0;
      var peak = $this.pq_1[r];
      $this.oq_1[r] = follow($this, $this.oq_1[r], peak, dt);
      var tmp0_0 = floors.hp_1;
      var tmp_0 = $this.nq_1[r];
      // Inline function 'kotlin.math.exp' call
      var x = -dt / 3.0;
      var tmp0_1 = tmp_0 * Math.exp(x);
      // Inline function 'kotlin.math.max' call
      var b_0 = $this.oq_1[r] * 0.55;
      // Inline function 'kotlin.math.max' call
      var b_1 = Math.max(tmp0_1, b_0);
      // Inline function 'kotlin.math.max' call
      var b_2 = Math.max(peak, b_1);
      var tmp$ret$5 = Math.max(tmp0_0, b_2);
      $this.nq_1[r] = tmp$ret$5;
      total = total + peak;
    }
     while (inductionVariable_0 < last_0);
  $this.tq_1 = follow($this, $this.tq_1, total, dt);
  var tmp_1 = $this;
  var tmp_2;
  if (total < floors.ip_1) {
    tmp_2 = 0.0;
  } else {
    var tmp_3 = total;
    // Inline function 'kotlin.math.max' call
    var a_0 = $this.tq_1;
    var tmp$ret$6 = Math.max(a_0, 0.001);
    tmp_2 = coerceIn_0(tmp_3 / tmp$ret$6, 0.0, 1.0);
  }
  tmp_1.uq_1 = tmp_2;
  var main = $this.cq_1[0];
  var contrast = sharpOf($this, 1.6, 2.0, 2.0);
  var levelCurve = sharpOf($this, 0.5, 0.85, 1.0);
  var bass = 0.0;
  var bassPoints = 0;
  var inductionVariable_1 = 0;
  var last_1 = $this.tp_1;
  if (inductionVariable_1 <= last_1)
    do {
      var j_0 = inductionVariable_1;
      inductionVariable_1 = inductionVariable_1 + 1 | 0;
      var r_0 = $this.wp_1[j_0];
      var peak_0 = $this.pq_1[r_0];
      var tmp_4;
      if (peak_0 > 0.0) {
        // Inline function 'kotlin.math.pow' call
        var this_0 = $this.bq_1[j_0] / peak_0;
        var tmp_5 = Math.pow(this_0, contrast);
        // Inline function 'kotlin.math.pow' call
        var this_1 = coerceIn_0(peak_0 / $this.nq_1[r_0], 0.0, 1.0);
        tmp_4 = tmp_5 * Math.pow(this_1, levelCurve);
      } else {
        tmp_4 = 0.0;
      }
      var v = tmp_4;
      if (r_0 === 0) {
        bass = bass + v;
        bassPoints = bassPoints + 1 | 0;
      }
      main[j_0] = coerceIn_0(v, 0.0, 1.0) * $this.yp_1[j_0];
    }
     while (!(j_0 === last_1));
  $this.sq_1 = bassPoints > 0 ? coerceIn_0(bass / bassPoints, 0.0, 1.0) : 0.0;
  var bottomFrom = numberToInt($this.tp_1 * (1.0 - 0.4));
  var inductionVariable_2 = bottomFrom + 1 | 0;
  var last_2 = $this.tp_1;
  if (inductionVariable_2 <= last_2)
    do {
      var j_1 = inductionVariable_2;
      inductionVariable_2 = inductionVariable_2 + 1 | 0;
      var t = (j_1 - bottomFrom | 0) / ($this.tp_1 - bottomFrom | 0);
      var ramp = t * t * (3.0 - 2.0 * t);
      var tmp0_2 = main[j_1];
      // Inline function 'kotlin.math.max' call
      var b_3 = main[$this.tp_1 - j_1 | 0] * 0.8 * ramp;
      main[j_1] = Math.max(tmp0_2, b_3);
    }
     while (!(j_1 === last_2));
  blurBy($this, main, sharpOf($this, 2, 1, 1));
  var inductionVariable_3 = 1;
  var last_3 = $this.lp_1;
  if (inductionVariable_3 < last_3)
    do {
      var l = inductionVariable_3;
      inductionVariable_3 = inductionVariable_3 + 1 | 0;
      // Inline function 'kotlin.collections.copyInto' call
      var destination = $this.cq_1[l];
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
      blurBy($this, $this.cq_1[l], $this.jp_1.n(l).bp_1 + extra);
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
    var destination = $this.cr_1;
    var endIndex = values.length;
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'kotlin.js.asDynamic' call
    var tmp = values;
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'kotlin.js.asDynamic' call
    arrayCopy(tmp, destination, 0, 0, endIndex);
    blur($this, $this.cr_1);
    var inductionVariable_0 = 0;
    var last = $this.tp_1;
    if (inductionVariable_0 <= last)
      do {
        var j = inductionVariable_0;
        inductionVariable_0 = inductionVariable_0 + 1 | 0;
        var _index_0__fvwizt = j;
        values[_index_0__fvwizt] = values[_index_0__fvwizt] + ($this.cr_1[j] - values[j]) * frac;
      }
       while (!(j === last));
  }
}
function blur($this, values) {
  var previous = values[1];
  var inductionVariable = 0;
  var last = $this.tp_1;
  if (inductionVariable <= last)
    do {
      var j = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var current = values[j];
      var next = j < $this.tp_1 ? values[j + 1 | 0] : previous;
      values[j] = 0.25 * previous + 0.5 * current + 0.25 * next;
      previous = current;
    }
     while (!(j === last));
}
function smoothLevels($this, steps, h) {
  var inductionVariable = 0;
  var last = $this.lp_1;
  if (inductionVariable < last)
    do {
      var l = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var slow = $this.jp_1.n(l).ap_1;
      var goal = $this.cq_1[l];
      var first = $this.dq_1[l];
      var second = $this.eq_1[l];
      var sum = 0.0;
      var inductionVariable_0 = 0;
      var last_0 = $this.tp_1;
      if (inductionVariable_0 <= last_0)
        do {
          var j = inductionVariable_0;
          inductionVariable_0 = inductionVariable_0 + 1 | 0;
          var up = rate($this, h, $this.zp_1[j] * slow * 0.5);
          var down = rate($this, h, $this.aq_1[j] * slow * 0.5);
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
          sum = sum + (j === 0 || j === $this.tp_1 ? b * 0.5 : b);
        }
         while (!(j === last_0));
      $this.rq_1[l] = coerceIn_0(sum / $this.tp_1, 0.0, 1.0);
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
  var last = $this.tp_1;
  if (inductionVariable <= last)
    $l$loop_2: do {
      var j = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var s = length * j / $this.tp_1;
      if (j === 0 || s < flat) {
        $this.jq_1[j] = j === 0 ? 0.0 : s;
        $this.kq_1[j] = -halfSide;
        $this.lq_1[j] = 0.0;
        $this.mq_1[j] = -1.0;
        continue $l$loop_2;
      }
      s = s - flat;
      if (s < arc && r > 0.0) {
        var a = s / r;
        // Inline function 'kotlin.math.sin' call
        var tmp$ret$1 = Math.sin(a);
        $this.lq_1[j] = tmp$ret$1;
        // Inline function 'kotlin.math.cos' call
        var tmp$ret$2 = Math.cos(a);
        $this.mq_1[j] = -tmp$ret$2;
        $this.jq_1[j] = flat + r * $this.lq_1[j];
        $this.kq_1[j] = -flat + r * $this.mq_1[j];
        continue $l$loop_2;
      }
      s = s - arc;
      if (s < 2.0 * flat) {
        $this.jq_1[j] = halfSide;
        $this.kq_1[j] = -flat + s;
        $this.lq_1[j] = 1.0;
        $this.mq_1[j] = 0.0;
        continue $l$loop_2;
      }
      s = s - 2.0 * flat;
      if (s < arc && r > 0.0 && j < $this.tp_1) {
        var a_0 = s / r;
        // Inline function 'kotlin.math.cos' call
        var tmp$ret$3 = Math.cos(a_0);
        $this.lq_1[j] = tmp$ret$3;
        // Inline function 'kotlin.math.sin' call
        var tmp$ret$4 = Math.sin(a_0);
        $this.mq_1[j] = tmp$ret$4;
        $this.jq_1[j] = flat + r * $this.lq_1[j];
        $this.kq_1[j] = flat + r * $this.mq_1[j];
        continue $l$loop_2;
      }
      s = s - arc;
      $this.jq_1[j] = j === $this.tp_1 ? 0.0 : coerceIn_0(flat - s, 0.0, flat);
      $this.kq_1[j] = halfSide;
      $this.lq_1[j] = 0.0;
      $this.mq_1[j] = 1.0;
    }
     while (!(j === last));
}
function shape_0($this, coverSide, cornerRadius, coverScale, spike, volume, heavy, step) {
  var side = coverSide > 0.0 && isFinite(coverSide) ? coverSide : 0.0;
  var scale = isFinite(coverScale) ? coerceIn_0(coverScale, 0.1, 10.0) : 1.0;
  outline($this, side * 0.5 * scale, cornerRadius * scale);
  var openAmp = 0.06 + (1.0 - 0.06) * $this.pp_1;
  var drive = coerceIn_0(spike, 0.0, 2.0) * volumeGain(volume);
  var sizeMul = isFinite($this.np_1) ? coerceIn_0($this.np_1, 0.1, 3.0) : 1.0;
  var full = side * 0.23 * maxVolumeBoost(volume) * openAmp * sizeMul;
  var gap = side * 0.02;
  var pumpPx = side * 0.01 * $this.xq_1 * $this.pp_1 * (0.4 + (1.0 - 0.4) * heavy);
  var tmp = side * 0.21;
  // Inline function 'kotlin.math.min' call
  // Inline function 'kotlin.math.max' call
  var a = tmp * Math.min(sizeMul, 1.5) - gap;
  var ceiling = Math.max(a, 0.0);
  $this.rp_1 = gap + ceiling;
  var resized = !(side === $this.zq_1);
  $this.zq_1 = side;
  var furthest = side * 0.7 * step;
  var inductionVariable = 0;
  if (inductionVariable < 128)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var j = i <= $this.tp_1 ? i : 128 - i | 0;
      $this.iq_1[imul_0(i, 2)] = i <= $this.tp_1 ? $this.jq_1[j] : -$this.jq_1[j];
      $this.iq_1[imul_0(i, 2) + 1 | 0] = $this.kq_1[j];
    }
     while (inductionVariable < 128);
  var inductionVariable_0 = 0;
  var last = $this.lp_1;
  if (inductionVariable_0 < last)
    do {
      var l = inductionVariable_0;
      inductionVariable_0 = inductionVariable_0 + 1 | 0;
      var size = $this.jp_1.n(l).cp_1;
      var off = $this.fq_1[l];
      var level = $this.eq_1[l];
      var p = $this.gq_1[l];
      var inductionVariable_1 = 0;
      var last_0 = $this.tp_1;
      if (inductionVariable_1 <= last_0)
        do {
          var j_0 = inductionVariable_1;
          inductionVariable_1 = inductionVariable_1 + 1 | 0;
          var v = level[j_0];
          var wanted = gap + knee($this, (v * (1.0 + 0.2 * heavy * v) * drive * full + pumpPx) * size, ceiling);
          var o = resized ? wanted : coerceIn_0(off[j_0] + coerceIn_0(wanted - off[j_0], -furthest, furthest), gap, gap + ceiling);
          off[j_0] = o;
          var x = $this.jq_1[j_0] + $this.lq_1[j_0] * o;
          var y = $this.kq_1[j_0] + $this.mq_1[j_0] * o;
          p[imul_0(j_0, 2)] = x;
          p[imul_0(j_0, 2) + 1 | 0] = y;
          if (1 <= j_0 ? j_0 < $this.tp_1 : false) {
            var m = 128 - j_0 | 0;
            p[imul_0(m, 2)] = -x;
            p[imul_0(m, 2) + 1 | 0] = y;
          }
        }
         while (!(j_0 === last_0));
      var c = $this.hq_1[l];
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
  this.jp_1 = layers;
  this.kp_1 = ranges;
  this.lp_1 = this.jp_1.m();
  this.mp_1 = OrbSource_PCM_getInstance();
  this.np_1 = 1.0;
  this.op_1 = 1.0;
  this.pp_1 = 0.0;
  this.qp_1 = 0.25;
  this.rp_1 = 0.0;
  this.sp_1 = 0.0;
  this.tp_1 = 64;
  this.up_1 = this.tp_1 + 1 | 0;
  this.vp_1 = this.kp_1.m();
  this.wp_1 = new Int32Array(this.up_1);
  this.xp_1 = new Float32Array(this.up_1);
  this.yp_1 = new Float32Array(this.up_1);
  this.zp_1 = new Float32Array(this.up_1);
  this.aq_1 = new Float32Array(this.up_1);
  this.bq_1 = new Float32Array(this.up_1);
  var tmp = this;
  var tmp_0 = 0;
  var tmp_1 = this.lp_1;
  // Inline function 'kotlin.arrayOfNulls' call
  var tmp_2 = Array(tmp_1);
  while (tmp_0 < tmp_1) {
    tmp_2[tmp_0] = new Float32Array(this.up_1);
    tmp_0 = tmp_0 + 1 | 0;
  }
  tmp.cq_1 = tmp_2;
  var tmp_3 = this;
  var tmp_4 = 0;
  var tmp_5 = this.lp_1;
  // Inline function 'kotlin.arrayOfNulls' call
  var tmp_6 = Array(tmp_5);
  while (tmp_4 < tmp_5) {
    tmp_6[tmp_4] = new Float32Array(this.up_1);
    tmp_4 = tmp_4 + 1 | 0;
  }
  tmp_3.dq_1 = tmp_6;
  var tmp_7 = this;
  var tmp_8 = 0;
  var tmp_9 = this.lp_1;
  // Inline function 'kotlin.arrayOfNulls' call
  var tmp_10 = Array(tmp_9);
  while (tmp_8 < tmp_9) {
    tmp_10[tmp_8] = new Float32Array(this.up_1);
    tmp_8 = tmp_8 + 1 | 0;
  }
  tmp_7.eq_1 = tmp_10;
  var tmp_11 = this;
  var tmp_12 = 0;
  var tmp_13 = this.lp_1;
  // Inline function 'kotlin.arrayOfNulls' call
  var tmp_14 = Array(tmp_13);
  while (tmp_12 < tmp_13) {
    tmp_14[tmp_12] = new Float32Array(this.up_1);
    tmp_12 = tmp_12 + 1 | 0;
  }
  tmp_11.fq_1 = tmp_14;
  var tmp_15 = this;
  var tmp_16 = 0;
  var tmp_17 = this.lp_1;
  // Inline function 'kotlin.arrayOfNulls' call
  var tmp_18 = Array(tmp_17);
  while (tmp_16 < tmp_17) {
    tmp_18[tmp_16] = new Float32Array(256);
    tmp_16 = tmp_16 + 1 | 0;
  }
  tmp_15.gq_1 = tmp_18;
  var tmp_19 = this;
  var tmp_20 = 0;
  var tmp_21 = this.lp_1;
  // Inline function 'kotlin.arrayOfNulls' call
  var tmp_22 = Array(tmp_21);
  while (tmp_20 < tmp_21) {
    tmp_22[tmp_20] = new Float32Array(768);
    tmp_20 = tmp_20 + 1 | 0;
  }
  tmp_19.hq_1 = tmp_22;
  this.iq_1 = new Float32Array(256);
  this.jq_1 = new Float32Array(this.up_1);
  this.kq_1 = new Float32Array(this.up_1);
  this.lq_1 = new Float32Array(this.up_1);
  this.mq_1 = new Float32Array(this.up_1);
  var tmp_23 = this;
  var tmp_24 = 0;
  var tmp_25 = this.vp_1;
  var tmp_26 = new Float32Array(tmp_25);
  while (tmp_24 < tmp_25) {
    tmp_26[tmp_24] = 5.0;
    tmp_24 = tmp_24 + 1 | 0;
  }
  tmp_23.nq_1 = tmp_26;
  this.oq_1 = new Float32Array(this.vp_1);
  this.pq_1 = new Float32Array(this.vp_1);
  var tmp_27 = this;
  var tmp_28 = 0;
  var tmp_29 = this.lp_1;
  var tmp_30 = new Float32Array(tmp_29);
  while (tmp_28 < tmp_29) {
    var tmp_31 = tmp_28;
    tmp_30[tmp_31] = this.jp_1.n(tmp_31).dp_1;
    tmp_28 = tmp_28 + 1 | 0;
  }
  tmp_27.qq_1 = tmp_30;
  this.rq_1 = new Float32Array(this.lp_1);
  this.sq_1 = 0.0;
  this.tq_1 = 0.0;
  this.uq_1 = 0.0;
  this.vq_1 = -2147483648;
  this.wq_1 = 1.0;
  this.xq_1 = 0.0;
  this.yq_1 = 0.0;
  this.zq_1 = 0.0;
  this.ar_1 = 0.0;
  this.br_1 = 0.0;
  // Inline function 'kotlin.collections.sumOf' call
  var sum = 0;
  var _iterator__ex2g4s = this.kp_1.j();
  while (_iterator__ex2g4s.k()) {
    var element = _iterator__ex2g4s.l();
    var tmp_32 = sum;
    sum = tmp_32 + element.wo_1;
  }
  var total = sum;
  var r = 0;
  var start = 0.0;
  var inductionVariable = 0;
  var last = this.tp_1;
  if (inductionVariable <= last)
    do {
      var j = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var t = j / this.tp_1 * total;
      while (r < (this.vp_1 - 1 | 0) && t >= start + this.kp_1.n(r).wo_1) {
        start = start + this.kp_1.n(r).wo_1;
        r = r + 1 | 0;
      }
      var within = coerceIn_0((t - start) / this.kp_1.n(r).wo_1, 0.0, 1.0);
      var from = displayBandAt(this.kp_1.n(r).uo_1);
      var to = displayBandAt(this.kp_1.n(r).vo_1);
      this.wp_1[j] = r;
      this.xp_1[j] = from + (to - from) * within;
      var rise = r === 0 ? coerceIn_0(within / 0.35, 0.0, 1.0) : 1.0;
      this.yp_1[j] = this.kp_1.n(r).zo_1 * (0.55 + (1.0 - 0.55) * rise * rise * (3.0 - 2.0 * rise));
      this.zp_1[j] = this.kp_1.n(r).xo_1;
      this.aq_1[j] = this.kp_1.n(r).yo_1;
    }
     while (!(j === last));
  this.cr_1 = new Float32Array(this.up_1);
}
protoOf(OrbGeometry).dr = function () {
  forgetSong(this);
  this.br_1 = this.pp_1;
  this.ar_1 = this.pp_1 > 0.0 ? 1.0 : 0.0;
};
protoOf(OrbGeometry).er = function (dt, playing, bands, bandsVersion, side, cornerRadius, coverScale, phaseLevel, spike, volume, heavy, kick, pulse) {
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
  var a = this.wq_1 + elapsed;
  tmp_0.wq_1 = Math.min(a, 10.0);
  if (!(bandsVersion === this.vq_1)) {
    this.vq_1 = bandsVersion;
    if (playing) {
      listen_0(this, bands, coerceIn_0(this.wq_1, 0.001, 0.2));
    }
    this.wq_1 = 0.0;
  }
  var live = playing && this.wq_1 < 1.0;
  if (!live) {
    var inductionVariable = 0;
    var last = this.lp_1;
    if (inductionVariable < last)
      do {
        var l = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        fill_0(this.cq_1[l], 0.0);
      }
       while (inductionVariable < last);
    this.uq_1 = 0.0;
    this.sq_1 = 0.0;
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
      this.xq_1 = this.xq_1 + (pumpGoal - this.xq_1) * (pumpGoal > this.xq_1 ? pumpUp : pumpDown);
    }
     while (inductionVariable_0 < steps);
  if (pumpGoal === 0.0 && this.xq_1 < 5.0E-4)
    this.xq_1 = 0.0;
  var phaseOpen = 0.35 + (1.0 - 0.35) * coerceIn_0((sane(this, phaseLevel) - 0.4) / 0.5, 0.0, 1.0);
  var loudOpen = coerceIn_0((this.uq_1 - 0.12) / 0.45, 0.0, 1.0);
  var openGoal = playing ? phaseOpen * loudOpen : 0.0;
  this.pp_1 = this.pp_1 + (openGoal - this.pp_1) * rate(this, step, openGoal > this.pp_1 ? 1.5 : 3.0);
  if (openGoal === 0.0 && this.pp_1 < 5.0E-4)
    this.pp_1 = 0.0;
  if (this.ar_1 > 0.0) {
    var tmp_3 = this;
    // Inline function 'kotlin.math.max' call
    var b_0 = this.ar_1 - elapsed / 0.9;
    tmp_3.ar_1 = Math.max(0.0, b_0);
    var cap = this.br_1 * this.ar_1 * this.ar_1 * (3.0 - 2.0 * this.ar_1);
    if (this.pp_1 > cap)
      this.pp_1 = cap;
  }
  var bassGoal = coerceAtMost_0(this.sq_1 * 1.5, 1.0);
  this.yq_1 = this.yq_1 + (bassGoal - this.yq_1) * rate(this, step, bassGoal > this.yq_1 ? 0.08 : 0.35);
  this.qp_1 = coerceIn_0(0.25 + (1.0 - 0.25) * this.yq_1 * (0.3 + 0.7 * this.pp_1), 0.0, 1.0);
  var inductionVariable_1 = 0;
  var last_0 = this.lp_1;
  if (inductionVariable_1 < last_0)
    do {
      var l_0 = inductionVariable_1;
      inductionVariable_1 = inductionVariable_1 + 1 | 0;
      this.qq_1[l_0] = this.jp_1.n(l_0).dp_1 + (1.0 - this.jp_1.n(l_0).dp_1) * this.pp_1;
    }
     while (inductionVariable_1 < last_0);
  this.sp_1 = (this.sp_1 + elapsed / 50.0) % 1.0;
  shape_0(this, side, cornerRadius, coverScale, sane(this, spike), sane(this, volume), coerceIn_0(sane(this, heavy), 0.0, 1.0), step);
};
protoOf(OrbGeometry).fr = function (layer) {
  return this.gq_1[layer];
};
protoOf(OrbGeometry).gr = function (layer) {
  return this.hq_1[layer];
};
protoOf(OrbGeometry).hr = function (layer) {
  return this.qq_1[layer];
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
protoOf(Companion_12).ir = function (key) {
  var tmp0 = get_entries_1();
  var tmp$ret$0;
  $l$block: {
    // Inline function 'kotlin.collections.firstOrNull' call
    var _iterator__ex2g4s = tmp0.j();
    while (_iterator__ex2g4s.k()) {
      var element = _iterator__ex2g4s.l();
      if (element.lr_1 === key) {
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
  this.lr_1 = key;
  this.mr_1 = min;
  this.nr_1 = max;
  this.or_1 = log;
  this.pr_1 = default_0;
}
protoOf(PartyFx).qr = function (value) {
  return isNaN_1(value) ? this.pr_1 : coerceIn_0(value, this.mr_1, this.nr_1);
};
protoOf(PartyFx).rr = function (position) {
  var p = isNaN_1(position) ? 0.5 : coerceIn_0(position, 0.0, 1.0);
  // Inline function 'kotlin.math.abs' call
  var x = p - 0.5;
  if (Math.abs(x) < 0.03)
    return 1.0;
  var tmp;
  if (this.or_1) {
    // Inline function 'kotlin.math.pow' call
    var this_0 = this.nr_1 / this.mr_1;
    var tmp$ret$1 = Math.pow(this_0, p);
    tmp = this.mr_1 * tmp$ret$1;
  } else {
    tmp = this.mr_1 + (this.nr_1 - this.mr_1) * p;
  }
  return this.qr(tmp);
};
protoOf(PartyFx).sr = function (value) {
  var v = this.qr(value);
  var tmp;
  if (this.or_1) {
    // Inline function 'kotlin.math.ln' call
    var x = v / this.mr_1;
    var tmp_0 = Math.log(x);
    // Inline function 'kotlin.math.ln' call
    var x_0 = this.nr_1 / this.mr_1;
    tmp = tmp_0 / Math.log(x_0);
  } else {
    tmp = (v - this.mr_1) / (this.nr_1 - this.mr_1);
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
    tmp_2[tmp_3] = get_entries_1().n(tmp_3).pr_1;
    tmp_0 = tmp_0 + 1 | 0;
  }
  tmp.tr_1 = tmp_2;
}
protoOf(PartySettings).ur = function (fx) {
  return this.tr_1[fx.g1_1];
};
protoOf(PartySettings).vr = function (fx, value) {
  this.tr_1[fx.g1_1] = fx.qr(value);
};
protoOf(PartySettings).jb = function () {
  // Inline function 'kotlin.collections.forEach' call
  var _iterator__ex2g4s = get_entries_1().j();
  while (_iterator__ex2g4s.k()) {
    var element = _iterator__ex2g4s.l();
    this.tr_1[element.g1_1] = element.pr_1;
  }
};
protoOf(PartySettings).wr = function () {
  return 0.5 * this.ur(PartyFx_WAVE_STRENGTH_getInstance());
};
protoOf(PartySettings).xr = function () {
  return 0.04 * this.ur(PartyFx_WAVE_WIDTH_getInstance());
};
protoOf(PartySettings).yr = function () {
  return 0.15 * this.ur(PartyFx_WAVE_WIDTH_getInstance());
};
protoOf(PartySettings).zr = function () {
  var tmp0 = new Long(400, 0);
  // Inline function 'kotlin.Long.div' call
  var other = this.ur(PartyFx_WAVE_OFTEN_getInstance());
  // Inline function 'kotlin.math.roundToLong' call
  var this_0 = toNumber(tmp0) / other;
  return roundToLong(this_0);
};
protoOf(PartySettings).as = function () {
  return this.ur(PartyFx_SHAKE_getInstance());
};
protoOf(PartySettings).bs = function () {
  return this.ur(PartyFx_STROBE_getInstance());
};
protoOf(PartySettings).cs = function () {
  return this.ur(PartyFx_FLASHES_getInstance());
};
protoOf(PartySettings).ds = function () {
  return this.ur(PartyFx_AURA_SIZE_getInstance());
};
protoOf(PartySettings).es = function () {
  return this.ur(PartyFx_AURA_SHARP_getInstance());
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
  this.fs_1 = size;
  this.gs_1 = this.fs_1 / 2 | 0;
  var tmp = this;
  var tmp_0 = 0;
  var tmp_1 = this.fs_1;
  var tmp_2 = new Float32Array(tmp_1);
  while (tmp_0 < tmp_1) {
    var tmp_3 = tmp_0;
    // Inline function 'kotlin.math.cos' call
    var x = 2.0 * 3.141592653589793 * tmp_3 / (this.fs_1 - 1 | 0);
    tmp_2[tmp_3] = 0.5 - 0.5 * Math.cos(x);
    tmp_0 = tmp_0 + 1 | 0;
  }
  tmp.hs_1 = tmp_2;
  this.is_1 = new Float32Array(this.fs_1);
  this.js_1 = new Float32Array(this.fs_1);
  this.ks_1 = new Float32Array(this.fs_1);
  this.ls_1 = new Int8Array(this.fs_1);
  this.ms_1 = 1.0;
}
protoOf(PcmFft).ns = function (samples, rateHz) {
  var tmp0 = this.is_1;
  var tmp2 = this.is_1;
  var tmp6 = this.gs_1;
  // Inline function 'kotlin.collections.copyInto' call
  var endIndex = this.fs_1;
  // Inline function 'kotlin.js.unsafeCast' call
  // Inline function 'kotlin.js.asDynamic' call
  var tmp = tmp0;
  // Inline function 'kotlin.js.unsafeCast' call
  // Inline function 'kotlin.js.asDynamic' call
  arrayCopy(tmp, tmp2, 0, tmp6, endIndex);
  var inductionVariable = 0;
  var last = this.gs_1;
  if (inductionVariable < last)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      this.is_1[(this.fs_1 - this.gs_1 | 0) + i | 0] = samples[i];
    }
     while (inductionVariable < last);
  var inductionVariable_0 = 0;
  var last_0 = this.fs_1;
  if (inductionVariable_0 < last_0)
    do {
      var i_0 = inductionVariable_0;
      inductionVariable_0 = inductionVariable_0 + 1 | 0;
      this.js_1[i_0] = this.is_1[i_0] * this.hs_1[i_0];
      this.ks_1[i_0] = 0.0;
    }
     while (inductionVariable_0 < last_0);
  fft(this, this.js_1, this.ks_1);
  var frameMax = 0.0;
  var inductionVariable_1 = 1;
  var last_1 = this.fs_1 / 2 | 0;
  if (inductionVariable_1 < last_1)
    do {
      var k = inductionVariable_1;
      inductionVariable_1 = inductionVariable_1 + 1 | 0;
      var tmp0_0 = frameMax;
      var tmp0_1 = this.js_1[k];
      // Inline function 'kotlin.math.hypot' call
      var y = this.ks_1[k];
      // Inline function 'kotlin.math.max' call
      var b = hypot(tmp0_1, y);
      frameMax = Math.max(tmp0_0, b);
    }
     while (inductionVariable_1 < last_1);
  var tmp_0 = this;
  var tmp0_2 = frameMax;
  var tmp_1 = this.ms_1;
  // Inline function 'kotlin.math.exp' call
  var x = -(this.gs_1 / rateHz) / 30.0;
  // Inline function 'kotlin.math.max' call
  var b_0 = tmp_1 * Math.exp(x);
  // Inline function 'kotlin.math.max' call
  var b_1 = Math.max(0.001, b_0);
  tmp_0.ms_1 = Math.max(tmp0_2, b_1);
  var scale = 100.0 / this.ms_1;
  this.ls_1[0] = push$b(scale, this.js_1[0]);
  this.ls_1[1] = push$b(scale, this.js_1[this.fs_1 / 2 | 0]);
  var inductionVariable_2 = 1;
  var last_2 = this.fs_1 / 2 | 0;
  if (inductionVariable_2 < last_2)
    do {
      var k_0 = inductionVariable_2;
      inductionVariable_2 = inductionVariable_2 + 1 | 0;
      this.ls_1[imul_0(2, k_0)] = push$b(scale, this.js_1[k_0]);
      this.ls_1[imul_0(2, k_0) + 1 | 0] = push$b(scale, this.ks_1[k_0]);
    }
     while (inductionVariable_2 < last_2);
  // Inline function 'kotlin.collections.copyOf' call
  // Inline function 'kotlin.js.asDynamic' call
  return this.ls_1.slice();
};
function RaveLog$sink$lambda(_unused_var__etf5q3, _unused_var__etf5q3_0) {
  return Unit_instance;
}
function RaveLog() {
  RaveLog_instance = this;
  var tmp = this;
  tmp.oe_1 = RaveLog$sink$lambda;
}
protoOf(RaveLog).pe = function (tag, message) {
  return this.oe_1(tag, message);
};
var RaveLog_instance;
function RaveLog_getInstance() {
  if (RaveLog_instance == null)
    new RaveLog();
  return RaveLog_instance;
}
function SongKey() {
  SongKey_instance = this;
  this.os_1 = Regex_init_$Create$('(\\s*[\u2022\xB7]\\s*(hi-?res\\s+)?(lossless|dolby atmos|atmos|spatial audio|hi-?res|explicit))+\\s*$', RegexOption_IGNORE_CASE_getInstance());
  this.ps_1 = Regex_init_$Create$('\\s*[\\(\\[].*?(feat|with|remaster|version|edit|live).*?[\\)\\]]', RegexOption_IGNORE_CASE_getInstance());
  this.qs_1 = Regex_init_$Create$('\\s+-\\s+.*(remaster|version|edit|live).*$', RegexOption_IGNORE_CASE_getInstance());
  this.rs_1 = Regex_init_$Create$_0('[^\\p{L}\\p{N}]+');
}
protoOf(SongKey).ss = function (a) {
  var tmp;
  if (a == null) {
    tmp = null;
  } else {
    // Inline function 'kotlin.text.replace' call
    tmp = this.os_1.n6(a, '');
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
protoOf(SongKey).ts = function (t) {
  // Inline function 'kotlin.text.replace' call
  var tmp0 = this.ps_1.n6(t, '');
  // Inline function 'kotlin.text.replace' call
  // Inline function 'kotlin.text.trim' call
  var this_0 = this.qs_1.n6(tmp0, '');
  return toString_1(trim(isCharSequence(this_0) ? this_0 : THROW_CCE()));
};
protoOf(SongKey).us = function (s) {
  // Inline function 'kotlin.text.lowercase' call
  // Inline function 'kotlin.js.asDynamic' call
  var tmp0 = s.toLowerCase();
  // Inline function 'kotlin.text.replace' call
  // Inline function 'kotlin.text.trim' call
  var this_0 = this.rs_1.n6(tmp0, ' ');
  return toString_1(trim(isCharSequence(this_0) ? this_0 : THROW_CCE()));
};
protoOf(SongKey).vs = function (title, artist) {
  var tmp0_elvis_lhs = this.ss(artist);
  return this.us(tmp0_elvis_lhs == null ? artist : tmp0_elvis_lhs) + '|' + this.us(this.ts(title));
};
protoOf(SongKey).ws = function (title, artist, durationMs) {
  var b = this.vs(title, artist);
  return compare(durationMs, new Long(0, 0)) <= 0 || b.length < 3 ? '' : b + '|' + this.xs(durationMs).toString();
};
protoOf(SongKey).xs = function (durationMs) {
  return divide(add(durationMs, new Long(500, 0)), new Long(1000, 0));
};
protoOf(SongKey).ys = function (title, artist, durationMs) {
  // Inline function 'kotlin.text.isEmpty' call
  var this_0 = this.ws(title, artist, durationMs);
  if (charSequenceLength(this_0) === 0)
    return emptyList();
  var b = this.vs(title, artist);
  var s = this.xs(durationMs);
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
  $this.wt_1 = 0.0;
  $this.xt_1 = 0.0;
  $this.yt_1 = 0.0;
  $this.zt_1 = 0.0;
  $this.au_1 = 0.0;
  $this.bu_1 = 0;
  $this.cu_1 = 0;
  $this.du_1 = 0;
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
  var tmp0 = $this.ju_1;
  // Inline function 'kotlin.comparisons.minOf' call
  var b = $this.iu_1.length;
  var n = Math.min(tmp0, b);
  if (n < 8)
    return $this.hu_1;
  // Inline function 'kotlin.also' call
  var this_0 = copyOf_1($this.iu_1, n);
  sort(this_0);
  var med = this_0[n / 2 | 0];
  var want = 60000.0 / med;
  var tmp;
  // Inline function 'kotlin.math.abs' call
  var x = want - $this.hu_1;
  if (Math.abs(x) > $this.hu_1 * 0.03) {
    tmp = want;
  } else {
    tmp = $this.hu_1;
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
  var a = $this.bu_1;
  var n = Math.max(a, 1);
  $this.pt_1.i(db_0($this, $this.yt_1 / n));
  $this.qt_1.i(db_0($this, $this.zt_1 / n));
  $this.rt_1.i(db_0($this, $this.au_1 / n));
  $this.st_1.i($this.wt_1 / n);
  $this.tt_1.i($this.xt_1 / n);
  $this.ut_1.i($this.cu_1);
  $this.vt_1.i($this.du_1);
  var c = $this.pt_1.m();
  $this.ot_1[0] = $this.pt_1.n(c - 1 | 0);
  $this.ot_1[1] = $this.qt_1.n(c - 1 | 0);
  $this.ot_1[2] = $this.rt_1.n(c - 1 | 0);
  $this.ot_1[3] = $this.cu_1;
  $this.ot_1[4] = $this.du_1;
  $this.ru_1 = $this.ru_1 + 1 | 0;
  if (c < 16) {
    setPart($this, SongPart_INTRO_getInstance(), pos, now, dur);
    return Unit_instance;
  }
  if ((c - $this.mu_1 | 0) < 10)
    return Unit_instance;
  var ss = sorted_0($this.pt_1);
  var p10 = ss.n(numberToInt(c * 0.1));
  var p90 = ss.n(coerceAtMost(numberToInt(c * 0.9), c - 1 | 0));
  var range = p90 - p10;
  var sRange = p90 - p10;
  var aS = sorted_0($this.qt_1);
  var aRange = aS.n(coerceAtMost(numberToInt(c * 0.9), c - 1 | 0)) - aS.n(numberToInt(c * 0.1));
  var pS = sorted_0($this.rt_1);
  var pRange = pS.n(coerceAtMost(numberToInt(c * 0.9), c - 1 | 0)) - pS.n(numberToInt(c * 0.1));
  var curSub = closeSlot$mean($this.pt_1, c - 2 | 0, c);
  var posSub = closeSlot$posS(p10, sRange, curSub);
  var posNow = closeSlot$full($this, p10, sRange, aS, c, aRange, pS, pRange, c - 2 | 0, c);
  var posPre = closeSlot$full($this, p10, sRange, aS, c, aRange, pS, pRange, (c - 2 | 0) - 4 | 0, c - 2 | 0);
  var barPos = closeSlot$full($this, p10, sRange, aS, c, aRange, pS, pRange, c - 4 | 0, c);
  var kickNow = sum_0(takeLast($this.ut_1, 2));
  var kickBar = sum_0(takeLast($this.ut_1, 4));
  var curAir = closeSlot$mean($this.qt_1, c - 2 | 0, c);
  var curPres = closeSlot$mean($this.rt_1, c - 2 | 0, c);
  $this.dt_1 = (closeSlot$rank(c, $this.pt_1, curSub) + closeSlot$rank(c, $this.qt_1, curAir) + closeSlot$rank(c, $this.rt_1, curPres)) / 3.0;
  var airRise = (curAir - closeSlot$mean($this.qt_1, (c - 2 | 0) - 4 | 0, c - 2 | 0)) / coerceAtLeast_1(aRange, 1.0);
  var presRise = (curPres - closeSlot$mean($this.rt_1, (c - 2 | 0) - 4 | 0, c - 2 | 0)) / coerceAtLeast_1(pRange, 1.0);
  var snareNow = sum_0(takeLast($this.vt_1, 4));
  var snareBefore = sum_0($this.vt_1.y(c - 8 | 0, c - 4 | 0));
  var snareRise = snareNow >= 3 && snareNow >= snareBefore * 1.5;
  var nS = sorted_0($this.st_1);
  var cS = sorted_0($this.tt_1);
  var noiseRise = (closeSlot$mean($this.st_1, c - 2 | 0, c) - closeSlot$mean($this.st_1, (c - 2 | 0) - 4 | 0, c - 2 | 0)) / coerceAtLeast_1(nS.n(coerceAtMost(numberToInt(c * 0.9), c - 1 | 0)) - nS.n(numberToInt(c * 0.1)), 0.02);
  var centRise = (closeSlot$mean($this.tt_1, c - 2 | 0, c) - closeSlot$mean($this.tt_1, (c - 2 | 0) - 4 | 0, c - 2 | 0)) / coerceAtLeast_1(cS.n(coerceAtMost(numberToInt(c * 0.9), c - 1 | 0)) - cS.n(numberToInt(c * 0.1)), 0.05);
  var signs = ((airRise > 0.15 || presRise > 0.15 ? 1 : 0) + (snareRise ? 1 : 0) | 0) + (noiseRise > 0.15 || centRise > 0.15 ? 1 : 0) | 0;
  var rising = signs >= 2;
  $this.ht_1[0] = posSub;
  $this.ht_1[1] = posNow;
  $this.ht_1[2] = posPre;
  $this.ht_1[3] = posNow - posPre;
  $this.ht_1[4] = airRise;
  $this.ht_1[5] = presRise;
  $this.ht_1[6] = noiseRise;
  $this.ht_1[7] = centRise;
  $this.ht_1[8] = snareNow;
  $this.ht_1[9] = snareNow / (snareBefore + 1.0);
  $this.ht_1[10] = kickNow;
  $this.ht_1[11] = $this.dt_1;
  $this.ht_1[12] = range;
  $this.ht_1[13] = posSub - closeSlot$posS(p10, sRange, closeSlot$mean($this.pt_1, (c - 2 | 0) - 4 | 0, c - 2 | 0));
  $this.ht_1[14] = closeSlot$posA(aS, c, aRange, curAir);
  $this.ht_1[15] = closeSlot$posP(pS, c, pRange, curPres);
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
  tmp.et_1 = tmp_0;
  var buildSlots = $this.ru_1;
  var expectDrop = $this.zs_1.equals(SongPart_BUILDUP_getInstance()) && $this.tu_1 > 0 && buildSlots >= ($this.tu_1 - 2 | 0);
  var jumpNeeded = expectDrop ? 0.18 : 0.25;
  $this.kt_1 = jumpNeeded;
  var jump = posNow - posPre;
  $this.ft_1 = range < 3.0 ? 0.0 : coerceIn_0(jump / jumpNeeded, 0.0, 1.0) * (kickNow > 0 ? 1.0 : 0.3);
  var fromBuild = $this.zs_1.equals(SongPart_BUILDUP_getInstance());
  var hit = range >= 3.0 && posNow >= 0.6 && jump >= jumpNeeded && kickNow >= 1 && !$this.zs_1.equals(SongPart_DROP_getInstance()) && (fromBuild || $this.ru_1 >= 8 || $this.gt_1 === 0);
  $this.ku_1 = hit ? $this.ku_1 + 1 | 0 : 0;
  var dropHit = $this.ku_1 >= 2 || (hit && jump >= jumpNeeded * 2.0);
  $this.pu_1 = buildEvidence ? $this.pu_1 + 1 | 0 : 0;
  $this.qu_1 = buildEvidence ? 0 : $this.qu_1 + 1 | 0;
  if ($this.zs_1.equals(SongPart_DROP_getInstance())) {
    $this.nu_1 = $this.nu_1 + (barPos - $this.nu_1) * 0.05;
    var fell = $this.ru_1 >= 8 && (barPos < $this.nu_1 - 0.35 || kickBar === 0);
    $this.ou_1 = fell ? $this.ou_1 + 1 | 0 : 0;
    if ($this.ou_1 >= 4) {
      setPart($this, buildEvidence ? SongPart_BUILDUP_getInstance() : SongPart_BREAKDOWN_getInstance(), pos, now, dur);
      $this.ou_1 = 0;
    }
  } else if (dropHit) {
    $this.gt_1 = $this.gt_1 + 1 | 0;
    setPart($this, SongPart_DROP_getInstance(), pos, now, dur);
    var tmp_2 = $this;
    var tmp_3;
    if ($this.gt_1 === 1) {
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
    tmp_2.at_1 = tmp_3;
    $this.nu_1 = posNow;
    $this.ou_1 = 0;
  } else {
    switch ($this.zs_1.g1_1) {
      case 0:
      case 5:
      case 2:
        if ($this.pu_1 >= 2) {
          setPart($this, SongPart_BUILDUP_getInstance(), pos, now, dur);
        }

        break;
      case 3:
        if ($this.qu_1 >= 8) {
          setPart($this, $this.gt_1 === 0 ? SongPart_INTRO_getInstance() : SongPart_BREAKDOWN_getInstance(), pos, now, dur);
        }

        break;
      default:
        break;
    }
  }
  if (compare(dur, new Long(0, 0)) > 0 && compare(pos, subtract(dur, new Long(20000, 0))) > 0 && $this.gt_1 > 0 && !$this.zs_1.equals(SongPart_DROP_getInstance())) {
    setPart($this, SongPart_OUTRO_getInstance(), pos, now, dur);
  }
  $this.su_1 = $this.su_1 + (0.35 + 0.95 * $this.dt_1 - $this.su_1) * 0.25;
}
function runModel($this) {
  var tmp = 0;
  var tmp_0 = get_MODEL_BASE().length;
  var tmp_1 = new Float32Array(tmp_0);
  while (tmp < tmp_0) {
    var tmp_2 = tmp;
    tmp_1[tmp_2] = $this.ht_1[get_MODEL_BASE()[tmp_2]];
    tmp = tmp + 1 | 0;
  }
  var base = tmp_1;
  $this.mt_1.i(base);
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
    var a = ($this.mt_1.m() - 1 | 0) - lag | 0;
    var tmp$ret$1 = Math.max(a, 0);
    var past = $this.mt_1.n(tmp$ret$1);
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
  var destination = $this.jt_1;
  var endIndex = x.length;
  // Inline function 'kotlin.js.unsafeCast' call
  // Inline function 'kotlin.js.asDynamic' call
  var tmp_3 = x;
  // Inline function 'kotlin.js.unsafeCast' call
  // Inline function 'kotlin.js.asDynamic' call
  arrayCopy(tmp_3, destination, 0, 0, endIndex);
  $this.lt_1 = BuildUpModel_getInstance().qa(x);
  $this.nt_1.i($this.lt_1);
  // Inline function 'kotlin.math.max' call
  var b = $this.nt_1.m() - 4 | 0;
  var from = Math.max(0, b);
  var sum = 0.0;
  var inductionVariable_2 = from;
  var last_2 = $this.nt_1.m();
  if (inductionVariable_2 < last_2)
    do {
      var i_1 = inductionVariable_2;
      inductionVariable_2 = inductionVariable_2 + 1 | 0;
      sum = sum + $this.nt_1.n(i_1);
    }
     while (inductionVariable_2 < last_2);
  $this.it_1 = sum / ($this.nt_1.m() - from | 0);
}
function setPart($this, p, pos, now, dur) {
  if (p.equals($this.zs_1))
    return Unit_instance;
  if ($this.zs_1.equals(SongPart_BUILDUP_getInstance()))
    $this.tu_1 = $this.ru_1;
  $this.zs_1 = p;
  $this.ru_1 = 0;
  if (!p.equals(SongPart_DROP_getInstance()))
    $this.at_1 = DropKind_NONE_getInstance();
  $this.bt_1 = p.f1_1;
  $this.ct_1 = now;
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
  var tmp0 = closeSlot$posS(p10, sRange, closeSlot$mean(this$0.pt_1, from, to));
  // Inline function 'kotlin.comparisons.minOf' call
  var b = (closeSlot$posA(aS, c, aRange, closeSlot$mean(this$0.qt_1, from, to)) + closeSlot$posP(pS, c, pRange, closeSlot$mean(this$0.rt_1, from, to))) / 2.0;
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
  this.zs_1 = SongPart_INTRO_getInstance();
  this.at_1 = DropKind_NONE_getInstance();
  this.bt_1 = '';
  this.ct_1 = new Long(0, 0);
  this.dt_1 = 0.0;
  this.et_1 = 0.0;
  this.ft_1 = 0.0;
  this.gt_1 = 0;
  this.ht_1 = new Float32Array(get_LISTENER_FEATURES().m());
  this.it_1 = 0.0;
  this.jt_1 = new Float32Array(imul_0(get_MODEL_BASE().length, 1 + get_MODEL_LAGS().length | 0));
  this.kt_1 = 0.25;
  this.lt_1 = 0.0;
  this.mt_1 = ArrayList_init_$Create$();
  this.nt_1 = ArrayList_init_$Create$();
  this.ot_1 = new Float32Array(5);
  this.pt_1 = ArrayList_init_$Create$();
  this.qt_1 = ArrayList_init_$Create$();
  this.rt_1 = ArrayList_init_$Create$();
  this.st_1 = ArrayList_init_$Create$();
  this.tt_1 = ArrayList_init_$Create$();
  this.ut_1 = ArrayList_init_$Create$();
  this.vt_1 = ArrayList_init_$Create$();
  this.wt_1 = 0.0;
  this.xt_1 = 0.0;
  this.yt_1 = 0.0;
  this.zt_1 = 0.0;
  this.au_1 = 0.0;
  this.bu_1 = 0;
  this.cu_1 = 0;
  this.du_1 = 0;
  this.eu_1 = 0.0;
  this.fu_1 = 0.0;
  this.gu_1 = new Long(-1, -1);
  this.hu_1 = 400.0;
  this.iu_1 = new Float32Array(32);
  this.ju_1 = 0;
  this.ku_1 = 0;
  this.lu_1 = null;
  this.mu_1 = 0;
  this.nu_1 = 0.0;
  this.ou_1 = 0;
  this.pu_1 = 0;
  this.qu_1 = 0;
  this.ru_1 = 0;
  this.su_1 = 0.4;
  this.tu_1 = 0;
  this.uu_1 = 0;
}
protoOf(SongListener).vu = function () {
  return this.hu_1;
};
protoOf(SongListener).wu = function () {
  return this.pt_1.m();
};
protoOf(SongListener).re = function (now) {
  this.st_1.z2();
  this.tt_1.z2();
  this.pt_1.z2();
  this.qt_1.z2();
  this.rt_1.z2();
  this.ut_1.z2();
  this.vt_1.z2();
  this.wt_1 = 0.0;
  this.xt_1 = 0.0;
  this.yt_1 = 0.0;
  this.zt_1 = 0.0;
  this.au_1 = 0.0;
  this.bu_1 = 0;
  this.cu_1 = 0;
  this.du_1 = 0;
  this.eu_1 = 0.0;
  this.fu_1 = 0.0;
  this.gu_1 = now;
  this.hu_1 = 400.0;
  this.ju_1 = 0;
  this.zs_1 = SongPart_INTRO_getInstance();
  this.at_1 = DropKind_NONE_getInstance();
  this.bt_1 = '';
  this.ct_1 = now;
  this.dt_1 = 0.0;
  this.et_1 = 0.0;
  this.ft_1 = 0.0;
  this.gt_1 = 0;
  this.mt_1.z2();
  this.nt_1.z2();
  this.it_1 = 0.0;
  this.lt_1 = 0.0;
  this.lu_1 = null;
  this.mu_1 = 0;
  this.ku_1 = 0;
  this.nu_1 = 0.0;
  this.ou_1 = 0;
  this.pu_1 = 0;
  this.qu_1 = 0;
  this.ru_1 = 0;
  this.su_1 = 0.4;
  this.tu_1 = 0;
  this.uu_1 = 0;
};
protoOf(SongListener).vj = function (f, now, positionMs, durationMs) {
  if (compare(this.gu_1, new Long(0, 0)) < 0) {
    this.re(now);
  }
  if (!(f === this.lu_1)) {
    this.lu_1 = f;
    var containsArg = f.zb_1;
    if (100.0 <= containsArg ? containsArg <= 260.0 : false) {
      this.iu_1[this.ju_1 % this.iu_1.length | 0] = fold(this, f.zb_1);
      this.ju_1 = this.ju_1 + 1 | 0;
    }
    if (f.qb_1 > 0.7 && this.eu_1 <= 0.7) {
      this.cu_1 = this.cu_1 + 1 | 0;
    }
    if (f.ac_1 > 0.5 && this.fu_1 <= 0.5) {
      this.du_1 = this.du_1 + 1 | 0;
    }
    this.eu_1 = f.qb_1;
    this.fu_1 = f.ac_1;
    this.wt_1 = this.wt_1 + f.nc_1;
    var tmp = this;
    var tmp_0 = this.xt_1;
    // Inline function 'kotlin.math.max' call
    var a = f.oc_1;
    // Inline function 'kotlin.math.ln' call
    var x = Math.max(a, 250.0);
    tmp.xt_1 = tmp_0 + Math.log(x);
    this.yt_1 = this.yt_1 + f.hc_1;
    this.zt_1 = this.zt_1 + f.gc_1;
    this.au_1 = this.au_1 + f.ic_1;
    this.bu_1 = this.bu_1 + 1 | 0;
  }
  var gap = subtract(now, this.gu_1);
  if (compare(gap, new Long(4000, 0)) > 0) {
    this.gu_1 = now;
    resetSlot(this);
    this.mu_1 = this.pt_1.m();
    this.ku_1 = 0;
    this.ou_1 = 0;
    this.pu_1 = 0;
    this.qu_1 = 0;
    return this.su_1;
  }
  if (toNumber(gap) >= this.hu_1) {
    closeSlot(this, positionMs, durationMs, now);
    this.gu_1 = add(this.gu_1, coerceAtLeast_0(numberToLong(this.hu_1), new Long(1, 0)));
    resetSlot(this);
    this.hu_1 = nextSlotMs(this);
  }
  return this.su_1;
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
  this.xu_1 = startMs;
  this.yu_1 = endMs;
  this.zu_1 = part;
  this.av_1 = fake;
  this.bv_1 = conf;
  this.cv_1 = source;
}
protoOf(MapPart).dv = function (startMs, endMs, part, fake, conf, source) {
  return new MapPart(startMs, endMs, part, fake, conf, source);
};
protoOf(MapPart).ev = function (startMs, endMs, part, fake, conf, source, $super) {
  startMs = startMs === VOID ? this.xu_1 : startMs;
  endMs = endMs === VOID ? this.yu_1 : endMs;
  part = part === VOID ? this.zu_1 : part;
  fake = fake === VOID ? this.av_1 : fake;
  conf = conf === VOID ? this.bv_1 : conf;
  source = source === VOID ? this.cv_1 : source;
  return $super === VOID ? this.dv(startMs, endMs, part, fake, conf, source) : $super.dv.call(this, startMs, endMs, part, fake, conf, source);
};
protoOf(MapPart).toString = function () {
  return 'MapPart(startMs=' + this.xu_1.toString() + ', endMs=' + this.yu_1.toString() + ', part=' + this.zu_1.toString() + ', fake=' + this.av_1 + ', conf=' + this.bv_1 + ', source=' + this.cv_1.toString() + ')';
};
protoOf(MapPart).hashCode = function () {
  var result = this.xu_1.hashCode();
  result = imul_0(result, 31) + this.yu_1.hashCode() | 0;
  result = imul_0(result, 31) + this.zu_1.hashCode() | 0;
  result = imul_0(result, 31) + getBooleanHashCode(this.av_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.bv_1) | 0;
  result = imul_0(result, 31) + this.cv_1.hashCode() | 0;
  return result;
};
protoOf(MapPart).equals = function (other) {
  if (this === other)
    return true;
  if (!(other instanceof MapPart))
    return false;
  if (!equalsLong(this.xu_1, other.xu_1))
    return false;
  if (!equalsLong(this.yu_1, other.yu_1))
    return false;
  if (!this.zu_1.equals(other.zu_1))
    return false;
  if (!(this.av_1 === other.av_1))
    return false;
  if (!equals(this.bv_1, other.bv_1))
    return false;
  if (!this.cv_1.equals(other.cv_1))
    return false;
  return true;
};
function SongAhead(part, fake, progress, msToEnd, nextPart, nextFake, msToDrop, dropNumber, dropCount, conf, source) {
  this.xi_1 = part;
  this.yi_1 = fake;
  this.zi_1 = progress;
  this.aj_1 = msToEnd;
  this.bj_1 = nextPart;
  this.cj_1 = nextFake;
  this.dj_1 = msToDrop;
  this.ej_1 = dropNumber;
  this.fj_1 = dropCount;
  this.gj_1 = conf;
  this.hj_1 = source;
}
protoOf(SongAhead).toString = function () {
  return 'SongAhead(part=' + this.xi_1.toString() + ', fake=' + this.yi_1 + ', progress=' + this.zi_1 + ', msToEnd=' + this.aj_1.toString() + ', nextPart=' + toString_0(this.bj_1) + ', nextFake=' + this.cj_1 + ', msToDrop=' + this.dj_1.toString() + ', dropNumber=' + this.ej_1 + ', dropCount=' + this.fj_1 + ', conf=' + this.gj_1 + ', source=' + this.hj_1.toString() + ')';
};
protoOf(SongAhead).hashCode = function () {
  var result = this.xi_1.hashCode();
  result = imul_0(result, 31) + getBooleanHashCode(this.yi_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.zi_1) | 0;
  result = imul_0(result, 31) + this.aj_1.hashCode() | 0;
  result = imul_0(result, 31) + (this.bj_1 == null ? 0 : this.bj_1.hashCode()) | 0;
  result = imul_0(result, 31) + getBooleanHashCode(this.cj_1) | 0;
  result = imul_0(result, 31) + this.dj_1.hashCode() | 0;
  result = imul_0(result, 31) + this.ej_1 | 0;
  result = imul_0(result, 31) + this.fj_1 | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.gj_1) | 0;
  result = imul_0(result, 31) + this.hj_1.hashCode() | 0;
  return result;
};
protoOf(SongAhead).equals = function (other) {
  if (this === other)
    return true;
  if (!(other instanceof SongAhead))
    return false;
  if (!this.xi_1.equals(other.xi_1))
    return false;
  if (!(this.yi_1 === other.yi_1))
    return false;
  if (!equals(this.zi_1, other.zi_1))
    return false;
  if (!equalsLong(this.aj_1, other.aj_1))
    return false;
  if (!equals(this.bj_1, other.bj_1))
    return false;
  if (!(this.cj_1 === other.cj_1))
    return false;
  if (!equalsLong(this.dj_1, other.dj_1))
    return false;
  if (!(this.ej_1 === other.ej_1))
    return false;
  if (!(this.fj_1 === other.fj_1))
    return false;
  if (!equals(this.gj_1, other.gj_1))
    return false;
  if (!this.hj_1.equals(other.hj_1))
    return false;
  return true;
};
function MapTap(posMs, part, exact, endMs) {
  exact = exact === VOID ? false : exact;
  endMs = endMs === VOID ? new Long(0, 0) : endMs;
  this.fv_1 = posMs;
  this.gv_1 = part;
  this.hv_1 = exact;
  this.iv_1 = endMs;
}
protoOf(MapTap).toString = function () {
  return 'MapTap(posMs=' + this.fv_1.toString() + ', part=' + this.gv_1.toString() + ', exact=' + this.hv_1 + ', endMs=' + this.iv_1.toString() + ')';
};
protoOf(MapTap).hashCode = function () {
  var result = this.fv_1.hashCode();
  result = imul_0(result, 31) + this.gv_1.hashCode() | 0;
  result = imul_0(result, 31) + getBooleanHashCode(this.hv_1) | 0;
  result = imul_0(result, 31) + this.iv_1.hashCode() | 0;
  return result;
};
protoOf(MapTap).equals = function (other) {
  if (this === other)
    return true;
  if (!(other instanceof MapTap))
    return false;
  if (!equalsLong(this.fv_1, other.fv_1))
    return false;
  if (!this.gv_1.equals(other.gv_1))
    return false;
  if (!(this.hv_1 === other.hv_1))
    return false;
  if (!equalsLong(this.iv_1, other.iv_1))
    return false;
  return true;
};
function sam$kotlin_Comparator$0_0(function_0) {
  this.jv_1 = function_0;
}
protoOf(sam$kotlin_Comparator$0_0).n7 = function (a, b) {
  return this.jv_1(a, b);
};
protoOf(sam$kotlin_Comparator$0_0).compare = function (a, b) {
  return this.n7(a, b);
};
protoOf(sam$kotlin_Comparator$0_0).p1 = function () {
  return this.jv_1;
};
protoOf(sam$kotlin_Comparator$0_0).equals = function (other) {
  var tmp;
  if (!(other == null) ? isInterface(other, Comparator) : false) {
    var tmp_0;
    if (!(other == null) ? isInterface(other, FunctionAdapter) : false) {
      tmp_0 = equals(this.p1(), other.p1());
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
  return hashCode_0(this.p1());
};
function SongMap$Companion$fromTaps$lambda(a, b) {
  // Inline function 'kotlin.comparisons.compareValuesBy' call
  var tmp = a.ca_1;
  var tmp$ret$2 = b.ca_1;
  return compareValues(tmp, tmp$ret$2);
}
function isDropStart($this, i, p) {
  if (!p.zu_1.equals(SongPart_DROP_getInstance()) || p.av_1)
    return false;
  var before = getOrNull_0($this.kj_1, i - 1 | 0);
  return before == null || !before.zu_1.equals(SongPart_DROP_getInstance()) || before.av_1 || compare(before.yu_1, p.xu_1) < 0;
}
function Companion_13() {
  Companion_instance_13 = this;
  this.kv_1 = new Long(500, 0);
  this.lv_1 = new Long(600, 0);
  this.mv_1 = new Long(13000, 0);
  this.nv_1 = new Long(26000, 0);
}
protoOf(Companion_13).ov = function (text) {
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
        if (element.f1_1 === c.n(2)) {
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
        if (element_0.f1_1 === c.n(5)) {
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
  if (!this_1.kj_1.o()) {
    tmp_5 = this_1;
  } else {
    tmp_5 = null;
  }
  return tmp_5;
};
protoOf(Companion_13).pv = function (taps, durationMs) {
  // Inline function 'kotlin.collections.map' call
  // Inline function 'kotlin.collections.mapTo' call
  var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(taps, 10));
  var _iterator__ex2g4s = taps.j();
  while (_iterator__ex2g4s.k()) {
    var item = _iterator__ex2g4s.l();
    var tmp;
    if (item.hv_1) {
      tmp = item.fv_1;
    } else {
      var tmp0 = new Long(0, 0);
      // Inline function 'kotlin.comparisons.maxOf' call
      var b = subtract(item.fv_1, new Long(600, 0));
      tmp = compare(tmp0, b) >= 0 ? tmp0 : b;
    }
    var tmp$ret$2 = new Triple(tmp, item.gv_1, item.iv_1);
    destination.i(tmp$ret$2);
  }
  // Inline function 'kotlin.collections.sortedBy' call
  // Inline function 'kotlin.comparisons.compareBy' call
  var tmp_0 = SongMap$Companion$fromTaps$lambda;
  var tmp$ret$5 = new sam$kotlin_Comparator$0_0(tmp_0);
  var s = sortedWith(destination, tmp$ret$5);
  // Inline function 'kotlin.collections.mapIndexed' call
  // Inline function 'kotlin.collections.mapIndexedTo' call
  var destination_0 = ArrayList_init_$Create$_0(collectionSizeOrDefault(s, 10));
  var index = 0;
  var _iterator__ex2g4s_0 = s.j();
  while (_iterator__ex2g4s_0.k()) {
    var item_0 = _iterator__ex2g4s_0.l();
    var _unary__edvuaz = index;
    index = _unary__edvuaz + 1 | 0;
    var i = checkIndexOverflow(_unary__edvuaz);
    var t = item_0.aa();
    var p = item_0.ba();
    var end = item_0.fa();
    var next = getOrNull_0(s, i + 1 | 0);
    var hold = p.equals(SongPart_BUILDUP_getInstance()) ? new Long(26000, 0) : new Long(13000, 0);
    var fake = p.equals(SongPart_DROP_getInstance()) && !(next == null) && next.da_1.equals(SongPart_BUILDUP_getInstance()) && compare(subtract(next.ca_1, t), new Long(10000, 0)) < 0;
    var tmp1_elvis_lhs = next == null ? null : next.ca_1;
    var tmp0_0 = tmp1_elvis_lhs == null ? new Long(-1, 2147483647) : tmp1_elvis_lhs;
    // Inline function 'kotlin.comparisons.minOf' call
    var b_0 = compare(end, t) > 0 ? end : add(t, hold);
    var tmp$ret$9 = compare(tmp0_0, b_0) <= 0 ? tmp0_0 : b_0;
    var tmp$ret$8 = new MapPart(t, tmp$ret$9, p, fake, 1.0, MapSource_TAP_getInstance());
    destination_0.i(tmp$ret$8);
  }
  var parts = destination_0;
  // Inline function 'kotlin.takeIf' call
  var this_0 = new SongMap(durationMs, false, parts);
  var tmp_1;
  // Inline function 'kotlin.collections.isNotEmpty' call
  if (!this_0.kj_1.o()) {
    tmp_1 = this_0;
  } else {
    tmp_1 = null;
  }
  return tmp_1;
};
var Companion_instance_13;
function Companion_getInstance_13() {
  if (Companion_instance_13 == null)
    new Companion_13();
  return Companion_instance_13;
}
function sam$kotlin_Comparator$0_1(function_0) {
  this.qv_1 = function_0;
}
protoOf(sam$kotlin_Comparator$0_1).n7 = function (a, b) {
  return this.qv_1(a, b);
};
protoOf(sam$kotlin_Comparator$0_1).compare = function (a, b) {
  return this.n7(a, b);
};
protoOf(sam$kotlin_Comparator$0_1).p1 = function () {
  return this.qv_1;
};
protoOf(sam$kotlin_Comparator$0_1).equals = function (other) {
  var tmp;
  if (!(other == null) ? isInterface(other, Comparator) : false) {
    var tmp_0;
    if (!(other == null) ? isInterface(other, FunctionAdapter) : false) {
      tmp_0 = equals(this.p1(), other.p1());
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
  return hashCode_0(this.p1());
};
function SongMap$parts$lambda(a, b) {
  // Inline function 'kotlin.comparisons.compareValuesBy' call
  var tmp = a.xu_1;
  var tmp$ret$2 = b.xu_1;
  return compareValues(tmp, tmp$ret$2);
}
function SongMap(durationMs, complete, parts) {
  Companion_getInstance_13();
  this.ij_1 = durationMs;
  this.jj_1 = complete;
  var tmp = this;
  // Inline function 'kotlin.collections.filter' call
  // Inline function 'kotlin.collections.filterTo' call
  var destination = ArrayList_init_$Create$();
  var _iterator__ex2g4s = parts.j();
  while (_iterator__ex2g4s.k()) {
    var element = _iterator__ex2g4s.l();
    if (compare(element.yu_1, element.xu_1) > 0 && compare(element.xu_1, new Long(0, 0)) >= 0) {
      destination.i(element);
    }
  }
  // Inline function 'kotlin.collections.sortedBy' call
  // Inline function 'kotlin.comparisons.compareBy' call
  var tmp_0 = SongMap$parts$lambda;
  var tmp$ret$4 = new sam$kotlin_Comparator$0_1(tmp_0);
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
    var tmp$ret$9 = !(next == null) && compare(next.xu_1, item.yu_1) < 0 ? item.ev(VOID, next.xu_1) : item;
    destination_0.i(tmp$ret$9);
  }
  // Inline function 'kotlin.collections.filter' call
  // Inline function 'kotlin.collections.filterTo' call
  var destination_1 = ArrayList_init_$Create$();
  var _iterator__ex2g4s_1 = destination_0.j();
  while (_iterator__ex2g4s_1.k()) {
    var element_0 = _iterator__ex2g4s_1.l();
    if (compare(element_0.yu_1, element_0.xu_1) > 0) {
      destination_1.i(element_0);
    }
  }
  tmp.kj_1 = destination_1;
  var tmp_1 = this;
  // Inline function 'kotlin.collections.filter' call
  var tmp0 = get_indices_2(this.kj_1);
  // Inline function 'kotlin.collections.filterTo' call
  var destination_2 = ArrayList_init_$Create$();
  var inductionVariable = tmp0.a9_1;
  var last = tmp0.b9_1;
  if (inductionVariable <= last)
    do {
      var element_1 = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var it = element_1;
      if (isDropStart(this, it, this.kj_1.n(it))) {
        destination_2.i(element_1);
      }
    }
     while (!(element_1 === last));
  tmp_1.lj_1 = destination_2;
  var tmp_2 = this;
  // Inline function 'kotlin.collections.map' call
  var this_0 = this.lj_1;
  // Inline function 'kotlin.collections.mapTo' call
  var destination_3 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
  var _iterator__ex2g4s_2 = this_0.j();
  while (_iterator__ex2g4s_2.k()) {
    var item_0 = _iterator__ex2g4s_2.l();
    var tmp$ret$18 = this.kj_1.n(item_0);
    destination_3.i(tmp$ret$18);
  }
  tmp_2.mj_1 = destination_3;
  var tmp_3 = this;
  // Inline function 'kotlin.collections.map' call
  var this_1 = this.mj_1;
  // Inline function 'kotlin.collections.mapTo' call
  var destination_4 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_1, 10));
  var _iterator__ex2g4s_3 = this_1.j();
  while (_iterator__ex2g4s_3.k()) {
    var item_1 = _iterator__ex2g4s_3.l();
    var tmp$ret$21 = item_1.xu_1;
    destination_4.i(tmp$ret$21);
  }
  tmp_3.nj_1 = destination_4;
}
protoOf(SongMap).rv = function (posMs) {
  var lo = 0;
  var hi = this.kj_1.m() - 1 | 0;
  while (lo <= hi) {
    var mid = (lo + hi | 0) / 2 | 0;
    var p = this.kj_1.n(mid);
    if (compare(posMs, p.xu_1) < 0)
      hi = mid - 1 | 0;
    else if (compare(posMs, p.yu_1) >= 0)
      lo = mid + 1 | 0;
    else
      return mid;
  }
  return -1;
};
protoOf(SongMap).sv = function (posMs) {
  var i = this.rv(posMs);
  if (i < 0)
    return null;
  var p = this.kj_1.n(i);
  var tmp0_safe_receiver = getOrNull_0(this.kj_1, i + 1 | 0);
  var tmp;
  if (tmp0_safe_receiver == null) {
    tmp = null;
  } else {
    // Inline function 'kotlin.takeIf' call
    var tmp_0;
    if (compare(subtract(tmp0_safe_receiver.xu_1, p.yu_1), new Long(500, 0)) <= 0) {
      tmp_0 = tmp0_safe_receiver;
    } else {
      tmp_0 = null;
    }
    tmp = tmp_0;
  }
  var next = tmp;
  var tmp0 = this.mj_1;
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
      if (compare(element.xu_1, posMs) <= 0) {
        count = count + 1 | 0;
        checkCountOverflow(count);
      }
    }
    tmp$ret$2 = count;
  }
  var number = tmp$ret$2;
  var tmp0_0 = this.mj_1;
  var tmp$ret$4;
  $l$block_0: {
    // Inline function 'kotlin.collections.firstOrNull' call
    var _iterator__ex2g4s_0 = tmp0_0.j();
    while (_iterator__ex2g4s_0.k()) {
      var element_0 = _iterator__ex2g4s_0.l();
      if (compare(element_0.xu_1, posMs) > 0) {
        tmp$ret$4 = element_0;
        break $l$block_0;
      }
    }
    tmp$ret$4 = null;
  }
  var upcoming = tmp$ret$4;
  var tmp_2 = coerceIn_0(toNumber(subtract(posMs, p.xu_1)) / toNumber(subtract(p.yu_1, p.xu_1)), 0.0, 1.0);
  var tmp_3 = subtract(p.yu_1, posMs);
  var tmp_4 = next == null ? null : next.zu_1;
  var tmp_5 = (next == null ? null : next.av_1) === true;
  var tmp_6;
  if (upcoming == null) {
    tmp_6 = null;
  } else {
    // Inline function 'kotlin.let' call
    tmp_6 = subtract(upcoming.xu_1, posMs);
  }
  var tmp4_elvis_lhs = tmp_6;
  return new SongAhead(p.zu_1, p.av_1, tmp_2, tmp_3, tmp_4, tmp_5, tmp4_elvis_lhs == null ? new Long(-1, -1) : tmp4_elvis_lhs, number, this.mj_1.m(), p.bv_1, p.cv_1);
};
protoOf(SongMap).tv = function (posMs, withinMs) {
  var best = -1;
  var bestD = withinMs;
  var _iterator__ex2g4s = this.lj_1.j();
  while (_iterator__ex2g4s.k()) {
    var i = _iterator__ex2g4s.l();
    var d = abs_0(subtract(this.kj_1.n(i).xu_1, posMs));
    if (compare(d, bestD) < 0) {
      bestD = d;
      best = i;
    }
  }
  return best;
};
protoOf(SongMap).uv = function (index) {
  return this.lj_1.p(index);
};
protoOf(SongMap).vv = function (top) {
  if (top == null)
    return this;
  var out = ArrayList_init_$Create$_1(top.kj_1);
  var _iterator__ex2g4s = this.kj_1.j();
  while (_iterator__ex2g4s.k()) {
    var p = _iterator__ex2g4s.l();
    var from = p.xu_1;
    var _iterator__ex2g4s_0 = top.kj_1.j();
    $l$loop: while (_iterator__ex2g4s_0.k()) {
      var t = _iterator__ex2g4s_0.l();
      if (compare(t.yu_1, from) <= 0 || compare(t.xu_1, p.yu_1) >= 0)
        continue $l$loop;
      if (compare(t.xu_1, from) > 0) {
        out.i(p.ev(from, t.xu_1));
      }
      var tmp0 = from;
      // Inline function 'kotlin.comparisons.maxOf' call
      var b = t.yu_1;
      from = compare(tmp0, b) >= 0 ? tmp0 : b;
    }
    if (compare(from, p.yu_1) < 0) {
      out.i(p.ev(from));
    }
  }
  return new SongMap(this.ij_1, this.jj_1, out);
};
protoOf(SongMap).wv = function () {
  var tmp;
  if (compare(this.ij_1, new Long(0, 0)) <= 0) {
    tmp = 0.0;
  } else {
    // Inline function 'kotlin.collections.sumOf' call
    var this_0 = this.kj_1;
    var sum = new Long(0, 0);
    var _iterator__ex2g4s = this_0.j();
    while (_iterator__ex2g4s.k()) {
      var element = _iterator__ex2g4s.l();
      var tmp_0 = sum;
      var tmp$ret$1 = subtract(element.yu_1, element.xu_1);
      sum = add(tmp_0, tmp$ret$1);
    }
    var tmp$ret$0 = sum;
    tmp = coerceIn_0(toNumber(tmp$ret$0) / toNumber(this.ij_1), 0.0, 1.0);
  }
  return tmp;
};
protoOf(SongMap).xv = function () {
  var tmp0 = this.kj_1;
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
      if (element.cv_1.equals(MapSource_AUTO_getInstance())) {
        tmp$ret$0 = true;
        break $l$block_0;
      }
    }
    tmp$ret$0 = false;
  }
  return tmp$ret$0;
};
protoOf(SongMap).yv = function () {
  var tmp;
  if (!this.xv()) {
    tmp = this;
  } else {
    // Inline function 'kotlin.collections.filter' call
    var tmp0 = this.kj_1;
    // Inline function 'kotlin.collections.filterTo' call
    var destination = ArrayList_init_$Create$();
    var _iterator__ex2g4s = tmp0.j();
    while (_iterator__ex2g4s.k()) {
      var element = _iterator__ex2g4s.l();
      if (!element.cv_1.equals(MapSource_AUTO_getInstance())) {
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
      tmp_1 = new SongMap(this.ij_1, false, tmp0_safe_receiver);
    }
    tmp = tmp_1;
  }
  return tmp;
};
protoOf(SongMap).zv = function () {
  // Inline function 'kotlin.text.buildString' call
  // Inline function 'kotlin.apply' call
  var this_0 = StringBuilder_init_$Create$_0();
  this_0.h5('1;').b6(this.ij_1).i5(_Char___init__impl__6a9atx(59)).a6(this.jj_1 ? 1 : 0);
  var _iterator__ex2g4s = this.kj_1.j();
  while (_iterator__ex2g4s.k()) {
    var p = _iterator__ex2g4s.l();
    this_0.i5(_Char___init__impl__6a9atx(59)).b6(p.xu_1).i5(_Char___init__impl__6a9atx(44)).b6(p.yu_1).i5(_Char___init__impl__6a9atx(44)).h5(p.zu_1.f1_1).i5(_Char___init__impl__6a9atx(44)).a6(p.av_1 ? 1 : 0).i5(_Char___init__impl__6a9atx(44)).a6(numberToInt(coerceIn_0(p.bv_1, 0.0, 1.0) * 100.0 + 0.5)).i5(_Char___init__impl__6a9atx(44)).h5(p.cv_1.f1_1);
  }
  return this_0.toString();
};
function shown($this, p) {
  return p.av_1 ? SongPart_BUILDUP_getInstance() : p.zu_1;
}
function learn($this, sample) {
  if (compare(abs_0(sample), new Long(1500, 0)) > 0)
    return Unit_instance;
  $this.qi_1.i(sample);
  if ($this.qi_1.m() > 7) {
    $this.qi_1.y2(0);
  }
  if ($this.qi_1.m() >= 2)
    $this.pi_1 = sorted_0($this.qi_1).n($this.qi_1.m() / 2 | 0);
}
function Companion_14() {
  Companion_instance_14 = this;
  this.aw_1 = false;
  this.bw_1 = 0.6;
  this.cw_1 = 2;
  this.dw_1 = new Long(250, 0);
  this.ew_1 = new Long(4000, 0);
  this.fw_1 = new Long(1000, 0);
  this.gw_1 = new Long(3000, 0);
  this.hw_1 = new Long(1500, 0);
}
var Companion_instance_14;
function Companion_getInstance_14() {
  if (Companion_instance_14 == null)
    new Companion_14();
  return Companion_instance_14;
}
function SongMapFollower() {
  Companion_getInstance_14();
  this.li_1 = null;
  this.mi_1 = null;
  this.ni_1 = null;
  this.oi_1 = false;
  this.pi_1 = new Long(0, 0);
  this.qi_1 = ArrayList_init_$Create$();
  this.ri_1 = new Long(-1, -1);
  this.si_1 = -1;
  this.ti_1 = -1;
  this.ui_1 = -1;
  this.vi_1 = 0;
  this.wi_1 = false;
}
protoOf(SongMapFollower).sj = function (m) {
  this.li_1 = m;
  var tmp = this;
  var tmp_0;
  if (this.wi_1) {
    tmp_0 = m;
  } else {
    tmp_0 = m == null ? null : m.yv();
  }
  tmp.mi_1 = tmp_0;
  this.ni_1 = null;
  this.oi_1 = false;
  this.ri_1 = new Long(-1, -1);
  this.si_1 = -1;
  this.ti_1 = -1;
  this.ui_1 = -1;
  this.vi_1 = 0;
};
protoOf(SongMapFollower).uj = function () {
  this.qi_1.z2();
  this.pi_1 = new Long(0, 0);
};
protoOf(SongMapFollower).ab = function (positionMs, hit, barMs) {
  var m = this.mi_1;
  if (m == null || this.oi_1 || compare(positionMs, new Long(0, 0)) < 0) {
    this.ni_1 = null;
    return null;
  }
  var raw = subtract(positionMs, this.pi_1);
  var jumpedBack = compare(this.ri_1, new Long(0, 0)) >= 0 && compare(raw, subtract(this.ri_1, new Long(1000, 0))) < 0;
  var jumpedOn = compare(this.ri_1, new Long(0, 0)) >= 0 && compare(raw, add(this.ri_1, new Long(3000, 0))) > 0;
  var jumped = compare(this.ri_1, new Long(0, 0)) < 0 || jumpedBack || jumpedOn;
  if (jumped) {
    this.si_1 = -1;
    this.ui_1 = -1;
    this.ti_1 = -1;
  }
  var tmp = this;
  var tmp_0;
  if (compare(this.ri_1, new Long(0, 0)) < 0 || jumpedBack) {
    tmp_0 = raw;
  } else {
    // Inline function 'kotlin.comparisons.maxOf' call
    var a = this.ri_1;
    tmp_0 = compare(a, raw) >= 0 ? a : raw;
  }
  tmp.ri_1 = tmp_0;
  var i = m.rv(this.ri_1);
  var here = m.sv(this.ri_1);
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
    tmp_2 = m.kj_1.n(tmp0_safe_receiver);
  }
  var mine = tmp_2;
  var controls = !(mine == null) && (!mine.cv_1.equals(MapSource_AUTO_getInstance()) || (this.wi_1 && mine.bv_1 >= 0.6));
  this.ni_1 = controls ? here : null;
  var d = m.tv(raw, new Long(4000, 0));
  if (d >= 0 && (!m.kj_1.n(d).cv_1.equals(MapSource_AUTO_getInstance()) || this.wi_1)) {
    var p = m.kj_1.n(d);
    var window_0 = numberToLong(p.cv_1.equals(MapSource_TAP_getInstance()) ? barMs : barMs * 0.5);
    var off = subtract(raw, p.xu_1);
    if (hit && !(this.ui_1 === d) && compare(off, window_0) > 0 && this.qi_1.m() < 2 && !p.cv_1.equals(MapSource_TAP_getInstance()) && p.bv_1 >= 0.6 && compare(subtract(positionMs, p.xu_1), new Long(1500, 0)) <= 0) {
      this.ui_1 = d;
      this.vi_1 = 0;
      learn(this, subtract(positionMs, p.xu_1));
    } else if (hit && !(this.ui_1 === d) && compare(abs_0(off), window_0) <= 0 && p.bv_1 >= 0.6) {
      this.ui_1 = d;
      this.vi_1 = 0;
      if (!p.cv_1.equals(MapSource_TAP_getInstance())) {
        learn(this, subtract(positionMs, p.xu_1));
      }
      if (compare(off, new Long(0, 0)) < 0 && !(d === i)) {
        this.si_1 = d;
        return SongPart_DROP_getInstance();
      }
    }
    if (jumped && compare(off, new Long(0, 0)) > 0)
      this.ti_1 = d;
    if (compare(off, new Long(1500, 0)) > 0 && !(this.ti_1 === d)) {
      this.ti_1 = d;
      var tmp_3;
      if (!(this.ui_1 === d) && p.cv_1.equals(MapSource_AUTO_getInstance())) {
        this.vi_1 = this.vi_1 + 1 | 0;
        tmp_3 = this.vi_1 >= 2;
      } else {
        tmp_3 = false;
      }
      if (tmp_3) {
        this.oi_1 = true;
        this.ni_1 = null;
        return null;
      }
    }
  }
  if (this.si_1 >= 0 && this.si_1 < m.kj_1.m() && compare(raw, m.kj_1.n(this.si_1).xu_1) < 0 && toNumber(subtract(m.kj_1.n(this.si_1).xu_1, raw)) <= barMs)
    return SongPart_DROP_getInstance();
  if (!controls || here == null || mine == null)
    return null;
  if (here.xi_1.equals(SongPart_DROP_getInstance()) && !here.yi_1) {
    var since = subtract(this.ri_1, mine.xu_1);
    if (m.uv(i) && !jumped && !(this.si_1 === i) && !(this.ui_1 === i) && compare(since, new Long(250, 0)) < 0) {
      var before = getOrNull_0(m.kj_1, i - 1 | 0);
      return !(before == null) && compare(subtract(mine.xu_1, before.yu_1), new Long(500, 0)) <= 0 ? shown(this, before) : null;
    }
    this.si_1 = i;
  } else if (this.si_1 >= 0 && !(i === this.si_1))
    this.si_1 = -1;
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
  this.iw_1 = posMs;
  this.jw_1 = lengthMs;
  this.kw_1 = sub;
  this.lw_1 = air;
  this.mw_1 = presence;
  this.nw_1 = kicks;
  this.ow_1 = snares;
  this.pw_1 = bands;
  this.qw_1 = livePart;
}
protoOf(MapSlot).rw = function (pos) {
  return new MapSlot(pos, this.jw_1, this.kw_1, this.lw_1, this.mw_1, this.nw_1, this.ow_1, this.pw_1, this.qw_1);
};
function Companion_15() {
  this.sw_1 = 12;
  this.tw_1 = 4000;
}
var Companion_instance_15;
function Companion_getInstance_15() {
  return Companion_instance_15;
}
function sam$kotlin_Comparator$0_2(function_0) {
  this.uw_1 = function_0;
}
protoOf(sam$kotlin_Comparator$0_2).n7 = function (a, b) {
  return this.uw_1(a, b);
};
protoOf(sam$kotlin_Comparator$0_2).compare = function (a, b) {
  return this.n7(a, b);
};
protoOf(sam$kotlin_Comparator$0_2).p1 = function () {
  return this.uw_1;
};
protoOf(sam$kotlin_Comparator$0_2).equals = function (other) {
  var tmp;
  if (!(other == null) ? isInterface(other, Comparator) : false) {
    var tmp_0;
    if (!(other == null) ? isInterface(other, FunctionAdapter) : false) {
      tmp_0 = equals(this.p1(), other.p1());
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
  return hashCode_0(this.p1());
};
function SongMapRecorder$ordered$lambda(this$0) {
  return function (a, b) {
    // Inline function 'kotlin.comparisons.compareValuesBy' call
    var tmp = this$0.vw_1.n(a).iw_1;
    var tmp$ret$2 = this$0.vw_1.n(b).iw_1;
    return compareValues(tmp, tmp$ret$2);
  };
}
function SongMapRecorder() {
  this.vw_1 = ArrayList_init_$Create$();
  this.ww_1 = 0;
  this.xw_1 = new Float32Array(12);
  this.yw_1 = 0;
  this.zw_1 = null;
}
protoOf(SongMapRecorder).sk = function () {
  this.vw_1.z2();
  this.ww_1 = 0;
  fill_0(this.xw_1, 0.0);
  this.yw_1 = 0;
  this.zw_1 = null;
};
protoOf(SongMapRecorder).ax = function (f, listener, livePart, positionMs) {
  if (!(f === this.zw_1)) {
    this.zw_1 = f;
    var per = f.vb_1.m() / 12 | 0;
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
              s = s + f.vb_1.n(imul_0(b, per) + k | 0);
            }
             while (inductionVariable_0 < per);
          var _array__4zh2yp = this.xw_1;
          _array__4zh2yp[b] = _array__4zh2yp[b] + s / per;
        }
         while (inductionVariable < 12);
      this.yw_1 = this.yw_1 + 1 | 0;
    }
  }
  if (listener.wu() < this.ww_1)
    this.ww_1 = listener.wu();
  if (listener.wu() === this.ww_1)
    return Unit_instance;
  this.ww_1 = listener.wu();
  var l = listener.ot_1;
  if (compare(positionMs, new Long(0, 0)) >= 0 && this.vw_1.m() < 4000) {
    var tmp = listener.vu();
    var tmp_0 = l[0];
    var tmp_1 = l[1];
    var tmp_2 = l[2];
    var tmp_3 = l[3];
    var tmp_4 = l[4];
    var tmp_5 = 0;
    var tmp_6 = new Float32Array(12);
    while (tmp_5 < 12) {
      var tmp_7 = tmp_5;
      var tmp_8 = this.xw_1[tmp_7];
      // Inline function 'kotlin.math.max' call
      var a = this.yw_1;
      tmp_6[tmp_7] = tmp_8 / Math.max(a, 1);
      tmp_5 = tmp_5 + 1 | 0;
    }
    this.vw_1.i(new MapSlot(positionMs, tmp, tmp_0, tmp_1, tmp_2, tmp_3, tmp_4, tmp_6, livePart));
  }
  fill_0(this.xw_1, 0.0);
  this.yw_1 = 0;
};
protoOf(SongMapRecorder).bx = function (offsetMs) {
  var out = ArrayList_init_$Create$();
  // Inline function 'kotlin.collections.sortedBy' call
  var this_0 = get_indices_2(this.vw_1);
  // Inline function 'kotlin.comparisons.compareBy' call
  var tmp = SongMapRecorder$ordered$lambda(this);
  var tmp$ret$1 = new sam$kotlin_Comparator$0_2(tmp);
  var _iterator__ex2g4s = sortedWith(this_0, tmp$ret$1).j();
  while (_iterator__ex2g4s.k()) {
    var i = _iterator__ex2g4s.l();
    var p = lastOrNull(out);
    if (p == null || toNumber(subtract(this.vw_1.n(i).iw_1, this.vw_1.n(p).iw_1)) >= this.vw_1.n(i).jw_1 * 0.6) {
      out.i(i);
    } else if (i > p) {
      out.s1(out.m() - 1 | 0, i);
    }
  }
  // Inline function 'kotlin.collections.map' call
  // Inline function 'kotlin.collections.mapTo' call
  var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(out, 10));
  var _iterator__ex2g4s_0 = out.j();
  while (_iterator__ex2g4s_0.k()) {
    var item = _iterator__ex2g4s_0.l();
    // Inline function 'kotlin.let' call
    var it = this.vw_1.n(item);
    var tmp$ret$4 = equalsLong(offsetMs, new Long(0, 0)) ? it : it.rw(coerceAtLeast_0(subtract(it.iw_1, offsetMs), new Long(0, 0)));
    destination.i(tmp$ret$4);
  }
  return destination;
};
function segments($this, cuts, full, raw, spread, hits) {
  var n = full.length;
  var thr = $this.tx(full);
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
    var tmp$ret$2 = !(next == null) && ((item.b9_1 - item.a9_1 | 0) + 1 | 0) < 16 && ((next.a9_1 - item.b9_1 | 0) - 1 | 0) <= 32;
    destination.i(tmp$ret$2);
  }
  var fake = destination;
  var tmp0 = get_indices_2(drops);
  var tmp$ret$3;
  $l$block: {
    // Inline function 'kotlin.collections.firstOrNull' call
    var inductionVariable = tmp0.a9_1;
    var last = tmp0.b9_1;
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
    tmp = drops.n(tmp0_safe_receiver).a9_1;
  }
  var tmp1_elvis_lhs = tmp;
  var firstReal = tmp1_elvis_lhs == null ? n : tmp1_elvis_lhs;
  // Inline function 'kotlin.collections.lastOrNull' call
  var last_0 = null;
  var progression = get_indices_2(drops);
  var inductionVariable_0 = progression.a9_1;
  var last_1 = progression.b9_1;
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
    tmp_0 = drops.n(tmp2_safe_receiver).b9_1;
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
      if (!item_0.qw_1.equals(SongPart_INTRO_getInstance())) {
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
    if (d.a9_1 > 0) {
      // Inline function 'kotlin.math.max' call
      var b = d.a9_1 - 16 | 0;
      var inductionVariable_1 = Math.max(0, b);
      var last_2 = d.a9_1;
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
    while (b_2 < n && part[b_2].equals(part[a]) && isFake[b_2] === isFake[a] && (b_2 === a || compare(subtract(slots.n(b_2).iw_1, slots.n(b_2 - 1 | 0).iw_1), new Long(4000, 0)) < 0)) {
      b_2 = b_2 + 1 | 0;
    }
    var tmp_4;
    if (b_2 < n && compare(subtract(slots.n(b_2).iw_1, slots.n(b_2 - 1 | 0).iw_1), new Long(4000, 0)) < 0) {
      tmp_4 = slots.n(b_2).iw_1;
    } else if (b_2 >= n && complete) {
      // Inline function 'kotlin.math.max' call
      var b_3 = slots.n(n - 1 | 0).iw_1;
      tmp_4 = compare(durationMs, b_3) >= 0 ? durationMs : b_3;
    } else {
      tmp_4 = add(slots.n(b_2 - 1 | 0).iw_1, numberToLong(slots.n(b_2 - 1 | 0).jw_1));
    }
    var end = tmp_4;
    parts.i(new MapPart(start_1($this, slots, a), b_2 < n && equalsLong(end, slots.n(b_2).iw_1) ? start_1($this, slots, b_2) : end, part[a], isFake[a], 0.65, MapSource_AUTO_getInstance()));
    a = b_2;
  }
  // Inline function 'kotlin.takeIf' call
  var this_0 = new SongMap(durationMs, complete, parts);
  var tmp_5;
  // Inline function 'kotlin.collections.isNotEmpty' call
  if (!this_0.kj_1.o()) {
    tmp_5 = this_0;
  } else {
    tmp_5 = null;
  }
  return tmp_5;
}
function start_1($this, slots, i) {
  var tmp;
  if (i === 0) {
    tmp = coerceAtLeast_0(new Long(0, 0), subtract(slots.n(0).iw_1, numberToLong(slots.n(0).jw_1)));
  } else {
    var tmp0 = new Long(0, 0);
    // Inline function 'kotlin.math.max' call
    var b = subtract(slots.n(i).iw_1, numberToLong(slots.n(i).jw_1));
    tmp = compare(tmp0, b) >= 0 ? tmp0 : b;
  }
  return tmp;
}
function rel($this, x) {
  var a = $this.ux(x, 0.1);
  var b = $this.ux(x, 0.9);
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
  var inductionVariable_0 = tmp0.a9_1;
  var last_0 = tmp0.b9_1;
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
  var tmp$ret$5 = new sam$kotlin_Comparator$0_3(tmp);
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
function sam$kotlin_Comparator$0_3(function_0) {
  this.vx_1 = function_0;
}
protoOf(sam$kotlin_Comparator$0_3).n7 = function (a, b) {
  return this.vx_1(a, b);
};
protoOf(sam$kotlin_Comparator$0_3).compare = function (a, b) {
  return this.n7(a, b);
};
protoOf(sam$kotlin_Comparator$0_3).p1 = function () {
  return this.vx_1;
};
protoOf(sam$kotlin_Comparator$0_3).equals = function (other) {
  var tmp;
  if (!(other == null) ? isInterface(other, Comparator) : false) {
    var tmp_0;
    if (!(other == null) ? isInterface(other, FunctionAdapter) : false) {
      tmp_0 = equals(this.p1(), other.p1());
    } else {
      tmp_0 = false;
    }
    tmp = tmp_0;
  } else {
    tmp = false;
  }
  return tmp;
};
protoOf(sam$kotlin_Comparator$0_3).hashCode = function () {
  return hashCode_0(this.p1());
};
function build$length(r) {
  return subtract(last(r).iw_1, first(r).iw_1);
}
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
  this.cx_1 = 0.8;
  this.dx_1 = 64;
  this.ex_1 = 4.0;
  this.fx_1 = 6.0;
  this.gx_1 = 4.0;
  this.hx_1 = 8;
  this.ix_1 = 6.0;
  this.jx_1 = 16;
  this.kx_1 = 16;
  this.lx_1 = 32;
  this.mx_1 = 0.65;
  this.nx_1 = 0.4;
  this.ox_1 = 0.5;
  this.px_1 = new Long(4000, 0);
  this.qx_1 = new Long(12000, 0);
  this.rx_1 = new Long(1500, 0);
  this.sx_1 = 0.1;
}
protoOf(SongMapper).wx = function (recorder, durationMs, offsetMs) {
  if (compare(durationMs, new Long(0, 0)) <= 0)
    return null;
  var s = recorder.bx(offsetMs);
  if (s.o())
    return null;
  var runs = ArrayList_init_$Create$();
  var from = 0;
  var inductionVariable = 1;
  var last_0 = s.m();
  if (inductionVariable <= last_0)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      if (i === s.m() || compare(subtract(s.n(i).iw_1, s.n(i - 1 | 0).iw_1), new Long(4000, 0)) >= 0) {
        runs.i(s.y(from, i));
        from = i;
      }
    }
     while (!(i === last_0));
  var tmp$ret$0;
  $l$block: {
    // Inline function 'kotlin.collections.maxBy' call
    var iterator = runs.j();
    if (!iterator.k())
      throw NoSuchElementException_init_$Create$();
    var maxElem = iterator.l();
    if (!iterator.k()) {
      tmp$ret$0 = maxElem;
      break $l$block;
    }
    var p0 = maxElem;
    var maxValue = build$length(p0);
    do {
      var e = iterator.l();
      var v = build$length(e);
      if (compareTo(maxValue, v) < 0) {
        maxElem = e;
        maxValue = v;
      }
    }
     while (iterator.k());
    tmp$ret$0 = maxElem;
  }
  var r = tmp$ret$0;
  var tmp = toNumber(build$length(r));
  // Inline function 'kotlin.Long.times' call
  if (tmp < toNumber(durationMs) * 0.4)
    return null;
  var tmp_0;
  var tmp_1;
  if (runs.m() === 1) {
    var tmp_2 = first(r).iw_1;
    // Inline function 'kotlin.Long.times' call
    var this_0 = new Long(4000, 0);
    var tmp$ret$4 = multiply(this_0, fromInt(2));
    tmp_1 = compare(tmp_2, tmp$ret$4) <= 0;
  } else {
    tmp_1 = false;
  }
  if (tmp_1) {
    tmp_0 = compare(subtract(durationMs, last(r).iw_1), new Long(12000, 0)) <= 0;
  } else {
    tmp_0 = false;
  }
  var whole = tmp_0;
  var tmp0_elvis_lhs = this.xx(r, durationMs, whole);
  var tmp_3;
  if (tmp0_elvis_lhs == null) {
    return null;
  } else {
    tmp_3 = tmp0_elvis_lhs;
  }
  var m = tmp_3;
  var tmp_4;
  var tmp_5;
  if (whole) {
    tmp_5 = true;
  } else {
    var tmp_6 = toNumber(build$length(r));
    // Inline function 'kotlin.Long.times' call
    tmp_5 = tmp_6 >= toNumber(durationMs) * 0.8;
  }
  if (tmp_5) {
    tmp_4 = m;
  } else {
    // Inline function 'kotlin.collections.map' call
    var this_1 = m.kj_1;
    // Inline function 'kotlin.collections.mapTo' call
    var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_1, 10));
    var _iterator__ex2g4s = this_1.j();
    while (_iterator__ex2g4s.k()) {
      var item = _iterator__ex2g4s.l();
      var tmp$ret$8 = item.ev(VOID, VOID, VOID, VOID, 0.5);
      destination.i(tmp$ret$8);
    }
    tmp_4 = new SongMap(durationMs, false, destination);
  }
  return tmp_4;
};
protoOf(SongMapper).xx = function (slots, durationMs, complete) {
  var n = slots.m();
  if (n < 64)
    return null;
  var tmp = 0;
  var tmp_0 = new Float32Array(n);
  while (tmp < n) {
    var tmp_1 = tmp;
    tmp_0[tmp_1] = slots.n(tmp_1).kw_1;
    tmp = tmp + 1 | 0;
  }
  var sub = rel(this, smooth(this, tmp_0, 3));
  var tmp_2 = 0;
  var tmp_3 = new Float32Array(n);
  while (tmp_2 < n) {
    var tmp_4 = tmp_2;
    tmp_3[tmp_4] = slots.n(tmp_4).lw_1;
    tmp_2 = tmp_2 + 1 | 0;
  }
  var air = rel(this, smooth(this, tmp_3, 3));
  var tmp_5 = 0;
  var tmp_6 = new Float32Array(n);
  while (tmp_5 < n) {
    var tmp_7 = tmp_5;
    tmp_6[tmp_7] = slots.n(tmp_7).mw_1;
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
  var spread = this.ux(full, 0.9) - this.ux(full, 0.1);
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
        tmp_15[tmp_16] = slots.n(tmp_16).pw_1[b_0];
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
    tmp_18[tmp_19] = slots.n(tmp_19).nw_1;
    tmp_17 = tmp_17 + 1 | 0;
  }
  features.i(smooth(this, tmp_18, 4));
  var tmp_20 = 0;
  var tmp_21 = new Float32Array(n);
  while (tmp_20 < n) {
    var tmp_22 = tmp_20;
    tmp_21[tmp_22] = slots.n(tmp_22).ow_1;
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
  var inductionVariable_0 = tmp0_0.a9_1;
  var last = tmp0_0.b9_1;
  if (inductionVariable_0 <= last)
    do {
      var element_0 = inductionVariable_0;
      inductionVariable_0 = inductionVariable_0 + 1 | 0;
      var it = element_0;
      if (slots.n(it).qw_1.equals(SongPart_DROP_getInstance()) && !slots.n(it - 1 | 0).qw_1.equals(SongPart_DROP_getInstance())) {
        destination.i(element_0);
      }
    }
     while (!(element_0 === last));
  var hits = destination;
  // Inline function 'kotlin.collections.filter' call
  var tmp0_1 = until(1, n);
  // Inline function 'kotlin.collections.filterTo' call
  var destination_0 = ArrayList_init_$Create$();
  var inductionVariable_1 = tmp0_1.a9_1;
  var last_0 = tmp0_1.b9_1;
  if (inductionVariable_1 <= last_0)
    do {
      var element_1 = inductionVariable_1;
      inductionVariable_1 = inductionVariable_1 + 1 | 0;
      var it_0 = element_1;
      if (!slots.n(it_0).qw_1.equals(SongPart_DROP_getInstance()) && slots.n(it_0 - 1 | 0).qw_1.equals(SongPart_DROP_getInstance())) {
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
protoOf(SongMapper).yx = function (old, fresh) {
  if (old == null)
    return fresh;
  var mine = old.yv();
  if (!(mine == null))
    return old.jj_1 && !old.xv() ? old : new SongMap(fresh.ij_1, fresh.jj_1, fresh.vv(mine).kj_1);
  // Inline function 'kotlin.collections.sumOf' call
  var this_0 = old.kj_1;
  var sum = new Long(0, 0);
  var _iterator__ex2g4s = this_0.j();
  while (_iterator__ex2g4s.k()) {
    var element = _iterator__ex2g4s.l();
    var tmp = sum;
    // Inline function 'kotlin.collections.sumOf' call
    var this_1 = fresh.kj_1;
    var sum_0 = new Long(0, 0);
    var _iterator__ex2g4s_0 = this_1.j();
    while (_iterator__ex2g4s_0.k()) {
      var element_0 = _iterator__ex2g4s_0.l();
      var tmp_0 = sum_0;
      var tmp0 = element.yu_1;
      // Inline function 'kotlin.math.min' call
      var b = element_0.yu_1;
      var tmp_1 = compare(tmp0, b) <= 0 ? tmp0 : b;
      var tmp0_0 = element.xu_1;
      // Inline function 'kotlin.math.max' call
      var b_0 = element_0.xu_1;
      var tmp$ret$5 = compare(tmp0_0, b_0) >= 0 ? tmp0_0 : b_0;
      var tmp$ret$3 = coerceAtLeast_0(subtract(tmp_1, tmp$ret$5), new Long(0, 0));
      sum_0 = add(tmp_0, tmp$ret$3);
    }
    var tmp$ret$1 = sum_0;
    sum = add(tmp, tmp$ret$1);
  }
  var tmp$ret$0 = sum;
  var shared = toNumber(tmp$ret$0) / toNumber(coerceAtLeast_0(fresh.ij_1, new Long(1, 0)));
  var tmp0_1 = old.wv();
  // Inline function 'kotlin.math.max' call
  var b_1 = fresh.wv();
  if (shared < Math.max(tmp0_1, b_1) - 0.1)
    return old.wv() > fresh.wv() ? old : fresh;
  var a = old.nj_1;
  var b_2 = fresh.nj_1;
  var tmp$ret$7;
  $l$block: {
    // Inline function 'kotlin.collections.count' call
    var tmp_2;
    if (isInterface(b_2, Collection)) {
      tmp_2 = b_2.o();
    } else {
      tmp_2 = false;
    }
    if (tmp_2) {
      tmp$ret$7 = 0;
      break $l$block;
    }
    var count = 0;
    var _iterator__ex2g4s_1 = b_2.j();
    while (_iterator__ex2g4s_1.k()) {
      var element_1 = _iterator__ex2g4s_1.l();
      var tmp$ret$9;
      $l$block_1: {
        // Inline function 'kotlin.collections.any' call
        var tmp_3;
        if (isInterface(a, Collection)) {
          tmp_3 = a.o();
        } else {
          tmp_3 = false;
        }
        if (tmp_3) {
          tmp$ret$9 = false;
          break $l$block_1;
        }
        var _iterator__ex2g4s_2 = a.j();
        while (_iterator__ex2g4s_2.k()) {
          var element_2 = _iterator__ex2g4s_2.l();
          if (compare(abs_0(subtract(element_2, element_1)), new Long(1500, 0)) <= 0) {
            tmp$ret$9 = true;
            break $l$block_1;
          }
        }
        tmp$ret$9 = false;
      }
      if (tmp$ret$9) {
        count = count + 1 | 0;
        checkCountOverflow(count);
      }
    }
    tmp$ret$7 = count;
  }
  var agree = tmp$ret$7;
  var tmp0_2 = a.m();
  // Inline function 'kotlin.math.max' call
  var b_3 = b_2.m();
  var all = Math.max(tmp0_2, b_3);
  var tmp_4;
  if (all === 0 || agree === all) {
    // Inline function 'kotlin.collections.maxOf' call
    var iterator = old.kj_1.j();
    if (!iterator.k())
      throw NoSuchElementException_init_$Create$();
    var maxValue = iterator.l().bv_1;
    while (iterator.k()) {
      var v = iterator.l().bv_1;
      // Inline function 'kotlin.comparisons.maxOf' call
      var a_0 = maxValue;
      maxValue = Math.max(a_0, v);
    }
    var tmp$ret$12 = maxValue;
    tmp_4 = coerceAtMost_0(tmp$ret$12 + 0.15, 0.95);
  } else {
    tmp_4 = 0.5;
  }
  var conf = tmp_4;
  var longest = old.jj_1 && !fresh.jj_1 || old.wv() > fresh.wv() ? old : fresh;
  // Inline function 'kotlin.collections.map' call
  var this_2 = longest.kj_1;
  // Inline function 'kotlin.collections.mapTo' call
  var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_2, 10));
  var _iterator__ex2g4s_3 = this_2.j();
  while (_iterator__ex2g4s_3.k()) {
    var item = _iterator__ex2g4s_3.l();
    var tmp$ret$18 = item.ev(VOID, VOID, VOID, VOID, conf);
    destination.i(tmp$ret$18);
  }
  return new SongMap(longest.ij_1, longest.jj_1, destination);
};
protoOf(SongMapper).ux = function (x, p) {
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
protoOf(SongMapper).tx = function (x) {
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
function SongNote(id, posMs, part, exact, at, endMs) {
  endMs = endMs === VOID ? new Long(0, 0) : endMs;
  this.zx_1 = id;
  this.ay_1 = posMs;
  this.by_1 = part;
  this.cy_1 = exact;
  this.dy_1 = at;
  this.ey_1 = endMs;
}
protoOf(SongNote).fy = function (id, posMs, part, exact, at, endMs) {
  return new SongNote(id, posMs, part, exact, at, endMs);
};
protoOf(SongNote).gy = function (id, posMs, part, exact, at, endMs, $super) {
  id = id === VOID ? this.zx_1 : id;
  posMs = posMs === VOID ? this.ay_1 : posMs;
  part = part === VOID ? this.by_1 : part;
  exact = exact === VOID ? this.cy_1 : exact;
  at = at === VOID ? this.dy_1 : at;
  endMs = endMs === VOID ? this.ey_1 : endMs;
  return $super === VOID ? this.fy(id, posMs, part, exact, at, endMs) : $super.fy.call(this, id, posMs, part, exact, at, endMs);
};
protoOf(SongNote).toString = function () {
  return 'SongNote(id=' + this.zx_1 + ', posMs=' + this.ay_1.toString() + ', part=' + this.by_1.toString() + ', exact=' + this.cy_1 + ', at=' + this.dy_1.toString() + ', endMs=' + this.ey_1.toString() + ')';
};
protoOf(SongNote).hashCode = function () {
  var result = getStringHashCode(this.zx_1);
  result = imul_0(result, 31) + this.ay_1.hashCode() | 0;
  result = imul_0(result, 31) + this.by_1.hashCode() | 0;
  result = imul_0(result, 31) + getBooleanHashCode(this.cy_1) | 0;
  result = imul_0(result, 31) + this.dy_1.hashCode() | 0;
  result = imul_0(result, 31) + this.ey_1.hashCode() | 0;
  return result;
};
protoOf(SongNote).equals = function (other) {
  if (this === other)
    return true;
  if (!(other instanceof SongNote))
    return false;
  if (!(this.zx_1 === other.zx_1))
    return false;
  if (!equalsLong(this.ay_1, other.ay_1))
    return false;
  if (!this.by_1.equals(other.by_1))
    return false;
  if (!(this.cy_1 === other.cy_1))
    return false;
  if (!equalsLong(this.dy_1, other.dy_1))
    return false;
  if (!equalsLong(this.ey_1, other.ey_1))
    return false;
  return true;
};
function _get_start__b8zdqp($this, $receiver) {
  var tmp;
  if ($receiver.cy_1) {
    tmp = $receiver.ay_1;
  } else {
    var tmp0 = new Long(0, 0);
    // Inline function 'kotlin.comparisons.maxOf' call
    var b = subtract($receiver.ay_1, new Long(600, 0));
    tmp = compare(tmp0, b) >= 0 ? tmp0 : b;
  }
  return tmp;
}
function newest($this, a, at, b, bt) {
  return b == null ? to(a, a == null ? new Long(0, 0) : at) : a == null || compare(bt, at) > 0 || (equalsLong(bt, at) && compareTo(b.zv(), a.zv()) > 0) ? to(b, bt) : to(a, at);
}
function union($this, a, b) {
  // Inline function 'kotlin.collections.groupBy' call
  var tmp0 = plus(a, b);
  // Inline function 'kotlin.collections.groupByTo' call
  var destination = LinkedHashMap_init_$Create$();
  var _iterator__ex2g4s = tmp0.j();
  while (_iterator__ex2g4s.k()) {
    var element = _iterator__ex2g4s.l();
    var key = element.zx_1;
    // Inline function 'kotlin.collections.getOrPut' call
    var value = destination.c1(key);
    var tmp;
    if (value == null) {
      var answer = ArrayList_init_$Create$();
      destination.r2(key, answer);
      tmp = answer;
    } else {
      tmp = value;
    }
    var list = tmp;
    list.i(element);
  }
  // Inline function 'kotlin.collections.map' call
  // Inline function 'kotlin.collections.mapTo' call
  var destination_0 = ArrayList_init_$Create$_0(destination.m());
  // Inline function 'kotlin.collections.iterator' call
  var _iterator__ex2g4s_0 = destination.e1().j();
  while (_iterator__ex2g4s_0.k()) {
    var item = _iterator__ex2g4s_0.l();
    // Inline function 'kotlin.collections.component2' call
    var same = item.a1();
    // Inline function 'kotlin.comparisons.compareBy' call
    var tmp_0 = SongRecord$Companion$union$lambda;
    // Inline function 'kotlin.comparisons.thenBy' call
    var this_0 = new sam$kotlin_Comparator$0_5(tmp_0);
    var tmp_1 = SongRecord$Companion$union$lambda_0(this_0);
    var tmp$ret$11 = new sam$kotlin_Comparator$0_5(tmp_1);
    var tmp$ret$8 = maxWith(same, tmp$ret$11);
    destination_0.i(tmp$ret$8);
  }
  var tmp_2 = take(sortedWith(destination_0, $this.ly_1), 200);
  // Inline function 'kotlin.comparisons.compareBy' call
  var tmp_3 = SongRecord$Companion$union$lambda_1;
  // Inline function 'kotlin.comparisons.thenBy' call
  var this_1 = new sam$kotlin_Comparator$0_5(tmp_3);
  var tmp_4 = SongRecord$Companion$union$lambda_2(this_1);
  var tmp$ret$13 = new sam$kotlin_Comparator$0_5(tmp_4);
  return sortedWith(tmp_2, tmp$ret$13);
}
function batch($this, id) {
  return substringBefore(id, _Char___init__impl__6a9atx(45), '');
}
function live($this, notes) {
  var out = ArrayList_init_$Create$();
  var _iterator__ex2g4s = sortedWith(notes, $this.ly_1).j();
  while (_iterator__ex2g4s.k()) {
    var n = _iterator__ex2g4s.l();
    var tmp$ret$0;
    $l$block_0: {
      // Inline function 'kotlin.collections.none' call
      var tmp;
      if (isInterface(out, Collection)) {
        tmp = out.o();
      } else {
        tmp = false;
      }
      if (tmp) {
        tmp$ret$0 = true;
        break $l$block_0;
      }
      var _iterator__ex2g4s_0 = out.j();
      while (_iterator__ex2g4s_0.k()) {
        var element = _iterator__ex2g4s_0.l();
        var tmp_0;
        if (!equalsLong(element.dy_1, n.dy_1)) {
          var tmp_1;
          var tmp_2;
          if (compare(abs_0(subtract(element.ay_1, n.ay_1)), new Long(4000, 0)) < 0) {
            var tmp_3;
            // Inline function 'kotlin.text.isEmpty' call
            var this_0 = batch(Companion_getInstance_16(), n.zx_1);
            if (charSequenceLength(this_0) === 0) {
              tmp_3 = true;
            } else {
              tmp_3 = !(batch(Companion_getInstance_16(), element.zx_1) === batch(Companion_getInstance_16(), n.zx_1));
            }
            tmp_2 = tmp_3;
          } else {
            tmp_2 = false;
          }
          if (tmp_2) {
            tmp_1 = true;
          } else {
            tmp_1 = (compare(element.ey_1, new Long(0, 0)) > 0 && compare(n.ay_1, element.ay_1) >= 0 && compare(n.ay_1, element.ey_1) < 0);
          }
          tmp_0 = tmp_1;
        } else {
          tmp_0 = false;
        }
        if (tmp_0) {
          tmp$ret$0 = false;
          break $l$block_0;
        }
      }
      tmp$ret$0 = true;
    }
    if (tmp$ret$0) {
      out.i(n);
    }
  }
  return out;
}
function notesMap($this, notes, durationMs) {
  var tmp = Companion_getInstance_13();
  // Inline function 'kotlin.collections.map' call
  // Inline function 'kotlin.collections.mapTo' call
  var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(notes, 10));
  var _iterator__ex2g4s = notes.j();
  while (_iterator__ex2g4s.k()) {
    var item = _iterator__ex2g4s.l();
    var tmp$ret$2 = new MapTap(item.ay_1, item.by_1, item.cy_1, item.ey_1);
    destination.i(tmp$ret$2);
  }
  return tmp.pv(destination, durationMs);
}
function sam$kotlin_Comparator$0_4(function_0) {
  this.my_1 = function_0;
}
protoOf(sam$kotlin_Comparator$0_4).n7 = function (a, b) {
  return this.my_1(a, b);
};
protoOf(sam$kotlin_Comparator$0_4).compare = function (a, b) {
  return this.n7(a, b);
};
protoOf(sam$kotlin_Comparator$0_4).p1 = function () {
  return this.my_1;
};
protoOf(sam$kotlin_Comparator$0_4).equals = function (other) {
  var tmp;
  if (!(other == null) ? isInterface(other, Comparator) : false) {
    var tmp_0;
    if (!(other == null) ? isInterface(other, FunctionAdapter) : false) {
      tmp_0 = equals(this.p1(), other.p1());
    } else {
      tmp_0 = false;
    }
    tmp = tmp_0;
  } else {
    tmp = false;
  }
  return tmp;
};
protoOf(sam$kotlin_Comparator$0_4).hashCode = function () {
  return hashCode_0(this.p1());
};
function sam$kotlin_Comparator$0_5(function_0) {
  this.ny_1 = function_0;
}
protoOf(sam$kotlin_Comparator$0_5).n7 = function (a, b) {
  return this.ny_1(a, b);
};
protoOf(sam$kotlin_Comparator$0_5).compare = function (a, b) {
  return this.n7(a, b);
};
protoOf(sam$kotlin_Comparator$0_5).p1 = function () {
  return this.ny_1;
};
protoOf(sam$kotlin_Comparator$0_5).equals = function (other) {
  var tmp;
  if (!(other == null) ? isInterface(other, Comparator) : false) {
    var tmp_0;
    if (!(other == null) ? isInterface(other, FunctionAdapter) : false) {
      tmp_0 = equals(this.p1(), other.p1());
    } else {
      tmp_0 = false;
    }
    tmp = tmp_0;
  } else {
    tmp = false;
  }
  return tmp;
};
protoOf(sam$kotlin_Comparator$0_5).hashCode = function () {
  return hashCode_0(this.p1());
};
function SongRecord$Companion$NEWEST$lambda(a, b) {
  // Inline function 'kotlin.comparisons.compareValuesBy' call
  var tmp = b.dy_1;
  var tmp$ret$2 = a.dy_1;
  return compareValues(tmp, tmp$ret$2);
}
function SongRecord$Companion$NEWEST$lambda_0($this) {
  return function (a, b) {
    var previousCompare = $this.compare(a, b);
    var tmp;
    if (!(previousCompare === 0)) {
      tmp = previousCompare;
    } else {
      // Inline function 'kotlin.comparisons.compareValuesBy' call
      var tmp_0 = b.zx_1;
      var tmp$ret$2 = a.zx_1;
      tmp = compareValues(tmp_0, tmp$ret$2);
    }
    return tmp;
  };
}
function SongRecord$Companion$union$lambda(a, b) {
  // Inline function 'kotlin.comparisons.compareValuesBy' call
  var tmp = a.dy_1;
  var tmp$ret$2 = b.dy_1;
  return compareValues(tmp, tmp$ret$2);
}
function SongRecord$Companion$union$lambda_0($this) {
  return function (a, b) {
    var previousCompare = $this.compare(a, b);
    var tmp;
    if (!(previousCompare === 0)) {
      tmp = previousCompare;
    } else {
      // Inline function 'kotlin.comparisons.compareValuesBy' call
      var tmp_0 = a.toString();
      var tmp$ret$2 = b.toString();
      tmp = compareValues(tmp_0, tmp$ret$2);
    }
    return tmp;
  };
}
function SongRecord$Companion$union$lambda_1(a, b) {
  // Inline function 'kotlin.comparisons.compareValuesBy' call
  var tmp = a.ay_1;
  var tmp$ret$2 = b.ay_1;
  return compareValues(tmp, tmp$ret$2);
}
function SongRecord$Companion$union$lambda_2($this) {
  return function (a, b) {
    var previousCompare = $this.compare(a, b);
    var tmp;
    if (!(previousCompare === 0)) {
      tmp = previousCompare;
    } else {
      // Inline function 'kotlin.comparisons.compareValuesBy' call
      var tmp_0 = a.zx_1;
      var tmp$ret$2 = b.zx_1;
      tmp = compareValues(tmp_0, tmp$ret$2);
    }
    return tmp;
  };
}
function decode$time($now, s) {
  var tmp0_safe_receiver = toLongOrNull(s);
  var tmp;
  if (tmp0_safe_receiver == null) {
    tmp = null;
  } else {
    // Inline function 'kotlin.let' call
    tmp = compare(tmp0_safe_receiver, new Long(0, 0)) < 0 || (compare($now, new Long(-936591360, 409)) > 0 && compare(tmp0_safe_receiver, add($now, new Long(86400000, 0))) > 0) ? new Long(0, 0) : tmp0_safe_receiver;
  }
  return tmp;
}
function decode$map(s) {
  var tmp;
  // Inline function 'kotlin.text.isEmpty' call
  if (charSequenceLength(s) === 0) {
    tmp = null;
  } else {
    tmp = Companion_getInstance_13().ov(s);
  }
  return tmp;
}
function fromMap$of($m, s) {
  // Inline function 'kotlin.collections.filter' call
  var tmp0 = $m.kj_1;
  // Inline function 'kotlin.collections.filterTo' call
  var destination = ArrayList_init_$Create$();
  var _iterator__ex2g4s = tmp0.j();
  while (_iterator__ex2g4s.k()) {
    var element = _iterator__ex2g4s.l();
    if (element.cv_1.equals(s)) {
      destination.i(element);
    }
  }
  return destination;
}
function Companion_16() {
  Companion_instance_16 = this;
  this.hy_1 = new Long(4000, 0);
  this.iy_1 = 200;
  this.jy_1 = new Long(86400000, 0);
  this.ky_1 = new Long(-936591360, 409);
  var tmp = this;
  // Inline function 'kotlin.comparisons.compareByDescending' call
  var tmp_0 = SongRecord$Companion$NEWEST$lambda;
  // Inline function 'kotlin.comparisons.thenByDescending' call
  var this_0 = new sam$kotlin_Comparator$0_4(tmp_0);
  var tmp_1 = SongRecord$Companion$NEWEST$lambda_0(this_0);
  tmp.ly_1 = new sam$kotlin_Comparator$0_4(tmp_1);
}
protoOf(Companion_16).oy = function (text, now) {
  // Inline function 'kotlin.text.trim' call
  var tmp$ret$0 = toString_1(trim(isCharSequence(text) ? text : THROW_CCE()));
  var f = split(tmp$ret$0, charArrayOf([_Char___init__impl__6a9atx(124)]));
  if (!(f.m() === 7) || !(f.n(0) === 'R1'))
    return null;
  var review = decode$map(f.n(2));
  var auto = decode$map(f.n(4));
  var tmp;
  var tmp_0 = review == null;
  // Inline function 'kotlin.text.isEmpty' call
  var this_0 = f.n(2);
  if (!(tmp_0 === (charSequenceLength(this_0) === 0))) {
    tmp = true;
  } else {
    var tmp_1 = auto == null;
    // Inline function 'kotlin.text.isEmpty' call
    var this_1 = f.n(4);
    tmp = !(tmp_1 === (charSequenceLength(this_1) === 0));
  }
  if (tmp)
    return null;
  var tmp_2;
  // Inline function 'kotlin.text.isEmpty' call
  var this_2 = f.n(6);
  if (charSequenceLength(this_2) === 0) {
    tmp_2 = emptyList();
  } else {
    // Inline function 'kotlin.collections.map' call
    var this_3 = split(f.n(6), charArrayOf([_Char___init__impl__6a9atx(59)]));
    // Inline function 'kotlin.collections.mapTo' call
    var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_3, 10));
    var _iterator__ex2g4s = this_3.j();
    while (_iterator__ex2g4s.k()) {
      var item = _iterator__ex2g4s.l();
      var c = split(item, charArrayOf([_Char___init__impl__6a9atx(44)]));
      var tmp_3;
      if (!(c.m() === 6)) {
        tmp_3 = true;
      } else {
        // Inline function 'kotlin.text.isEmpty' call
        var this_4 = c.n(0);
        tmp_3 = charSequenceLength(this_4) === 0;
      }
      if (tmp_3)
        return null;
      var tmp0 = get_entries_0();
      var tmp$ret$8;
      $l$block: {
        // Inline function 'kotlin.collections.firstOrNull' call
        var _iterator__ex2g4s_0 = tmp0.j();
        while (_iterator__ex2g4s_0.k()) {
          var element = _iterator__ex2g4s_0.l();
          if (element.f1_1 === c.n(2)) {
            tmp$ret$8 = element;
            break $l$block;
          }
        }
        tmp$ret$8 = null;
      }
      var tmp0_elvis_lhs = tmp$ret$8;
      var tmp_4;
      if (tmp0_elvis_lhs == null) {
        return null;
      } else {
        tmp_4 = tmp0_elvis_lhs;
      }
      var part = tmp_4;
      var tmp_5 = c.n(0);
      var tmp1_safe_receiver = toLongOrNull(c.n(1));
      var tmp_6;
      if (tmp1_safe_receiver == null) {
        tmp_6 = null;
      } else {
        // Inline function 'kotlin.takeIf' call
        var tmp_7;
        if (compare(tmp1_safe_receiver, new Long(0, 0)) >= 0) {
          tmp_7 = tmp1_safe_receiver;
        } else {
          tmp_7 = null;
        }
        tmp_6 = tmp_7;
      }
      var tmp2_elvis_lhs = tmp_6;
      var tmp_8;
      if (tmp2_elvis_lhs == null) {
        return null;
      } else {
        tmp_8 = tmp2_elvis_lhs;
      }
      var tmp_9 = tmp_8;
      var tmp_10 = c.n(3) === '1';
      var tmp3_elvis_lhs = decode$time(now, c.n(4));
      var tmp_11;
      if (tmp3_elvis_lhs == null) {
        return null;
      } else {
        tmp_11 = tmp3_elvis_lhs;
      }
      var tmp_12 = tmp_11;
      var tmp4_elvis_lhs = toLongOrNull(c.n(5));
      var tmp_13;
      if (tmp4_elvis_lhs == null) {
        return null;
      } else {
        tmp_13 = tmp4_elvis_lhs;
      }
      var tmp$ret$6 = new SongNote(tmp_5, tmp_9, part, tmp_10, tmp_12, tmp_13);
      destination.i(tmp$ret$6);
    }
    tmp_2 = destination;
  }
  var notes = tmp_2;
  var tmp0_elvis_lhs_0 = decode$time(now, f.n(1));
  var tmp_14;
  if (tmp0_elvis_lhs_0 == null) {
    return null;
  } else {
    tmp_14 = tmp0_elvis_lhs_0;
  }
  var tmp_15 = tmp_14;
  var tmp1_elvis_lhs = decode$time(now, f.n(3));
  var tmp_16;
  if (tmp1_elvis_lhs == null) {
    return null;
  } else {
    tmp_16 = tmp1_elvis_lhs;
  }
  var tmp_17 = tmp_16;
  var tmp2_elvis_lhs_0 = decode$time(now, f.n(5));
  var tmp_18;
  if (tmp2_elvis_lhs_0 == null) {
    return null;
  } else {
    tmp_18 = tmp2_elvis_lhs_0;
  }
  return new SongRecord(review, tmp_15, auto, tmp_17, tmp_18, union(this, notes, emptyList()));
};
protoOf(Companion_16).py = function (text, now, $super) {
  now = now === VOID ? new Long(0, 0) : now;
  return $super === VOID ? this.oy(text, now) : $super.oy.call(this, text, now);
};
protoOf(Companion_16).qy = function (m, at) {
  // Inline function 'kotlin.takeIf' call
  var this_0 = fromMap$of(m, MapSource_REVIEW_getInstance());
  var tmp;
  // Inline function 'kotlin.collections.isNotEmpty' call
  if (!this_0.o()) {
    tmp = this_0;
  } else {
    tmp = null;
  }
  var tmp0_safe_receiver = tmp;
  var tmp_0;
  if (tmp0_safe_receiver == null) {
    tmp_0 = null;
  } else {
    // Inline function 'kotlin.let' call
    tmp_0 = new SongMap(m.ij_1, m.jj_1 && !m.xv(), tmp0_safe_receiver);
  }
  var review = tmp_0;
  // Inline function 'kotlin.takeIf' call
  var this_1 = fromMap$of(m, MapSource_AUTO_getInstance());
  var tmp_1;
  // Inline function 'kotlin.collections.isNotEmpty' call
  if (!this_1.o()) {
    tmp_1 = this_1;
  } else {
    tmp_1 = null;
  }
  var tmp1_safe_receiver = tmp_1;
  var tmp_2;
  if (tmp1_safe_receiver == null) {
    tmp_2 = null;
  } else {
    // Inline function 'kotlin.let' call
    tmp_2 = new SongMap(m.ij_1, m.jj_1 && tmp1_safe_receiver.m() === m.kj_1.m(), tmp1_safe_receiver);
  }
  var auto = tmp_2;
  // Inline function 'kotlin.collections.map' call
  var this_2 = fromMap$of(m, MapSource_TAP_getInstance());
  // Inline function 'kotlin.collections.mapTo' call
  var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_2, 10));
  var _iterator__ex2g4s = this_2.j();
  while (_iterator__ex2g4s.k()) {
    var item = _iterator__ex2g4s.l();
    var tmp$ret$12 = new SongNote('m' + item.xu_1.toString() + item.zu_1.f1_1, item.xu_1, item.zu_1, true, add(at, new Long(1, 0)), item.yu_1);
    destination.i(tmp$ret$12);
  }
  var notes = destination;
  return new SongRecord(review, !(review == null) ? at : new Long(0, 0), auto, !(auto == null) ? at : new Long(0, 0), new Long(0, 0), union(this, notes, emptyList()));
};
var Companion_instance_16;
function Companion_getInstance_16() {
  if (Companion_instance_16 == null)
    new Companion_16();
  return Companion_instance_16;
}
function SongRecord$encode$lambda(it) {
  return it.zx_1 + ',' + it.ay_1.toString() + ',' + it.by_1.f1_1 + ',' + (it.cy_1 ? 1 : 0) + ',' + it.dy_1.toString() + ',' + it.ey_1.toString();
}
function SongRecord(review, reviewAt, auto, autoAt, deniedAt, notes) {
  Companion_getInstance_16();
  review = review === VOID ? null : review;
  reviewAt = reviewAt === VOID ? new Long(0, 0) : reviewAt;
  auto = auto === VOID ? null : auto;
  autoAt = autoAt === VOID ? new Long(0, 0) : autoAt;
  deniedAt = deniedAt === VOID ? new Long(0, 0) : deniedAt;
  notes = notes === VOID ? emptyList() : notes;
  this.ry_1 = review;
  this.sy_1 = reviewAt;
  this.ty_1 = auto;
  this.uy_1 = autoAt;
  this.vy_1 = deniedAt;
  this.wy_1 = notes;
}
protoOf(SongRecord).xy = function () {
  var tmp0_safe_receiver = this.ty_1;
  var tmp;
  if (tmp0_safe_receiver == null) {
    tmp = null;
  } else {
    // Inline function 'kotlin.takeIf' call
    var tmp_0;
    if (compare(this.uy_1, this.vy_1) > 0) {
      tmp_0 = tmp0_safe_receiver;
    } else {
      tmp_0 = null;
    }
    tmp = tmp_0;
  }
  return tmp;
};
protoOf(SongRecord).yy = function () {
  var tmp;
  if (!(this.ry_1 == null)) {
    tmp = true;
  } else {
    // Inline function 'kotlin.collections.isNotEmpty' call
    tmp = !this.wy_1.o();
  }
  return tmp;
};
protoOf(SongRecord).zy = function (durationMs, mac) {
  var tmp0_elvis_lhs = this.ry_1;
  var tmp;
  if (tmp0_elvis_lhs == null) {
    var tmp_0;
    if (mac == null) {
      tmp_0 = null;
    } else {
      // Inline function 'kotlin.takeIf' call
      var tmp_1;
      var tmp0 = mac.kj_1;
      var tmp$ret$2;
      $l$block_0: {
        // Inline function 'kotlin.collections.any' call
        var tmp_2;
        if (isInterface(tmp0, Collection)) {
          tmp_2 = tmp0.o();
        } else {
          tmp_2 = false;
        }
        if (tmp_2) {
          tmp$ret$2 = false;
          break $l$block_0;
        }
        var _iterator__ex2g4s = tmp0.j();
        while (_iterator__ex2g4s.k()) {
          var element = _iterator__ex2g4s.l();
          if (element.cv_1.equals(MapSource_REVIEW_getInstance())) {
            tmp$ret$2 = true;
            break $l$block_0;
          }
        }
        tmp$ret$2 = false;
      }
      if (tmp$ret$2) {
        tmp_1 = mac;
      } else {
        tmp_1 = null;
      }
      tmp_0 = tmp_1;
    }
    tmp = tmp_0;
  } else {
    tmp = tmp0_elvis_lhs;
  }
  var approved = tmp;
  if (!(approved == null)) {
    var tmp_3 = Companion_getInstance_16();
    // Inline function 'kotlin.collections.filter' call
    var tmp0_0 = this.wy_1;
    // Inline function 'kotlin.collections.filterTo' call
    var destination = ArrayList_init_$Create$();
    var _iterator__ex2g4s_0 = tmp0_0.j();
    while (_iterator__ex2g4s_0.k()) {
      var element_0 = _iterator__ex2g4s_0.l();
      if (compare(element_0.dy_1, !(this.ry_1 == null) ? this.sy_1 : new Long(0, 0)) > 0) {
        destination.i(element_0);
      }
    }
    var newer = live(tmp_3, destination);
    // Inline function 'kotlin.collections.map' call
    // Inline function 'kotlin.collections.mapTo' call
    var destination_0 = ArrayList_init_$Create$_0(collectionSizeOrDefault(newer, 10));
    var _iterator__ex2g4s_1 = newer.j();
    while (_iterator__ex2g4s_1.k()) {
      var item = _iterator__ex2g4s_1.l();
      // Inline function 'kotlin.takeIf' call
      var this_0 = approved.rv(_get_start__b8zdqp(Companion_getInstance_16(), item));
      var tmp_4;
      if (this_0 >= 0) {
        tmp_4 = this_0;
      } else {
        tmp_4 = null;
      }
      var tmp0_safe_receiver = tmp_4;
      var tmp_5;
      if (tmp0_safe_receiver == null) {
        tmp_5 = null;
      } else {
        // Inline function 'kotlin.let' call
        tmp_5 = approved.kj_1.n(tmp0_safe_receiver);
      }
      var here = tmp_5;
      var tmp$ret$9 = compare(item.ey_1, new Long(0, 0)) > 0 || here == null ? item : item.gy(VOID, VOID, VOID, VOID, VOID, here.yu_1);
      destination_0.i(tmp$ret$9);
    }
    var top = destination_0;
    var said = approved.vv(notesMap(Companion_getInstance_16(), top, durationMs));
    var tmp_6;
    if (said.jj_1) {
      tmp_6 = said;
    } else {
      var tmp2_safe_receiver = this.xy();
      var tmp3_safe_receiver = tmp2_safe_receiver == null ? null : tmp2_safe_receiver.vv(said);
      var tmp4_elvis_lhs = tmp3_safe_receiver == null ? null : tmp3_safe_receiver.kj_1;
      tmp_6 = new SongMap(said.ij_1, false, tmp4_elvis_lhs == null ? said.kj_1 : tmp4_elvis_lhs);
    }
    return tmp_6;
  }
  var base = mac == null ? this.xy() : mac;
  var top_0 = notesMap(Companion_getInstance_16(), live(Companion_getInstance_16(), this.wy_1), durationMs);
  var tmp7_elvis_lhs = base == null ? null : base.vv(top_0);
  return tmp7_elvis_lhs == null ? top_0 : tmp7_elvis_lhs;
};
protoOf(SongRecord).az = function (durationMs, mac, $super) {
  mac = mac === VOID ? null : mac;
  return $super === VOID ? this.zy(durationMs, mac) : $super.zy.call(this, durationMs, mac);
};
protoOf(SongRecord).bz = function (new_0) {
  // Inline function 'kotlin.collections.map' call
  // Inline function 'kotlin.collections.mapTo' call
  var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(new_0, 10));
  var _iterator__ex2g4s = new_0.j();
  while (_iterator__ex2g4s.k()) {
    var item = _iterator__ex2g4s.l();
    var tmp$ret$2 = item.zx_1;
    destination.i(tmp$ret$2);
  }
  var ids = toSet_0(destination);
  var tmp = Companion_getInstance_16();
  // Inline function 'kotlin.collections.filter' call
  var tmp0 = this.wy_1;
  // Inline function 'kotlin.collections.filterTo' call
  var destination_0 = ArrayList_init_$Create$();
  var _iterator__ex2g4s_0 = tmp0.j();
  while (_iterator__ex2g4s_0.k()) {
    var element = _iterator__ex2g4s_0.l();
    if (!ids.p(element.zx_1)) {
      destination_0.i(element);
    }
  }
  return this.cz(VOID, VOID, VOID, VOID, VOID, union(tmp, destination_0, new_0));
};
protoOf(SongRecord).dz = function (map, now) {
  // Inline function 'kotlin.collections.map' call
  var this_0 = map.kj_1;
  // Inline function 'kotlin.collections.mapTo' call
  var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
  var _iterator__ex2g4s = this_0.j();
  while (_iterator__ex2g4s.k()) {
    var item = _iterator__ex2g4s.l();
    var tmp$ret$2 = item.ev(VOID, VOID, VOID, VOID, 1.0, MapSource_REVIEW_getInstance());
    destination.i(tmp$ret$2);
  }
  return this.cz(new SongMap(map.ij_1, map.jj_1, destination), now);
};
protoOf(SongRecord).ez = function (map, now) {
  return this.cz(VOID, VOID, map, now);
};
protoOf(SongRecord).fz = function (now) {
  // Inline function 'kotlin.comparisons.maxOf' call
  var a = this.vy_1;
  var tmp$ret$0 = compare(a, now) >= 0 ? a : now;
  return this.cz(VOID, VOID, VOID, VOID, tmp$ret$0);
};
protoOf(SongRecord).gz = function (o) {
  var r = newest(Companion_getInstance_16(), this.ry_1, this.sy_1, o.ry_1, o.sy_1);
  var a = newest(Companion_getInstance_16(), this.ty_1, this.uy_1, o.ty_1, o.uy_1);
  var tmp0 = this.vy_1;
  // Inline function 'kotlin.comparisons.maxOf' call
  var b = o.vy_1;
  var tmp$ret$0 = compare(tmp0, b) >= 0 ? tmp0 : b;
  return new SongRecord(r.y9_1, r.z9_1, a.y9_1, a.z9_1, tmp$ret$0, union(Companion_getInstance_16(), this.wy_1, o.wy_1));
};
protoOf(SongRecord).zv = function () {
  var tmp0_safe_receiver = this.ry_1;
  // Inline function 'kotlin.text.orEmpty' call
  var tmp0_elvis_lhs = tmp0_safe_receiver == null ? null : tmp0_safe_receiver.zv();
  var tmp = tmp0_elvis_lhs == null ? '' : tmp0_elvis_lhs;
  var tmp1_safe_receiver = this.ty_1;
  // Inline function 'kotlin.text.orEmpty' call
  var tmp0_elvis_lhs_0 = tmp1_safe_receiver == null ? null : tmp1_safe_receiver.zv();
  var tmp_0 = tmp0_elvis_lhs_0 == null ? '' : tmp0_elvis_lhs_0;
  return joinToString_0(listOf_0(['R1', this.sy_1, tmp, this.uy_1, tmp_0, this.vy_1, joinToString_0(this.wy_1, ';', VOID, VOID, VOID, VOID, SongRecord$encode$lambda)]), '|');
};
protoOf(SongRecord).hz = function (review, reviewAt, auto, autoAt, deniedAt, notes) {
  return new SongRecord(review, reviewAt, auto, autoAt, deniedAt, notes);
};
protoOf(SongRecord).cz = function (review, reviewAt, auto, autoAt, deniedAt, notes, $super) {
  review = review === VOID ? this.ry_1 : review;
  reviewAt = reviewAt === VOID ? this.sy_1 : reviewAt;
  auto = auto === VOID ? this.ty_1 : auto;
  autoAt = autoAt === VOID ? this.uy_1 : autoAt;
  deniedAt = deniedAt === VOID ? this.vy_1 : deniedAt;
  notes = notes === VOID ? this.wy_1 : notes;
  return $super === VOID ? this.hz(review, reviewAt, auto, autoAt, deniedAt, notes) : $super.hz.call(this, review, reviewAt, auto, autoAt, deniedAt, notes);
};
protoOf(SongRecord).toString = function () {
  return 'SongRecord(review=' + toString_0(this.ry_1) + ', reviewAt=' + this.sy_1.toString() + ', auto=' + toString_0(this.ty_1) + ', autoAt=' + this.uy_1.toString() + ', deniedAt=' + this.vy_1.toString() + ', notes=' + toString_1(this.wy_1) + ')';
};
protoOf(SongRecord).hashCode = function () {
  var result = this.ry_1 == null ? 0 : hashCode_0(this.ry_1);
  result = imul_0(result, 31) + this.sy_1.hashCode() | 0;
  result = imul_0(result, 31) + (this.ty_1 == null ? 0 : hashCode_0(this.ty_1)) | 0;
  result = imul_0(result, 31) + this.uy_1.hashCode() | 0;
  result = imul_0(result, 31) + this.vy_1.hashCode() | 0;
  result = imul_0(result, 31) + hashCode_0(this.wy_1) | 0;
  return result;
};
protoOf(SongRecord).equals = function (other) {
  if (this === other)
    return true;
  if (!(other instanceof SongRecord))
    return false;
  if (!equals(this.ry_1, other.ry_1))
    return false;
  if (!equalsLong(this.sy_1, other.sy_1))
    return false;
  if (!equals(this.ty_1, other.ty_1))
    return false;
  if (!equalsLong(this.uy_1, other.uy_1))
    return false;
  if (!equalsLong(this.vy_1, other.vy_1))
    return false;
  if (!equals(this.wy_1, other.wy_1))
    return false;
  return true;
};
function Companion_17() {
  this.iz_1 = 'nyere';
}
var Companion_instance_17;
function Companion_getInstance_17() {
  return Companion_instance_17;
}
function SyncResult(text, send, problem) {
  this.jz_1 = text;
  this.kz_1 = send;
  this.lz_1 = problem;
}
function sam$kotlin_Comparator$0_6(function_0) {
  this.mz_1 = function_0;
}
protoOf(sam$kotlin_Comparator$0_6).n7 = function (a, b) {
  return this.mz_1(a, b);
};
protoOf(sam$kotlin_Comparator$0_6).compare = function (a, b) {
  return this.n7(a, b);
};
protoOf(sam$kotlin_Comparator$0_6).p1 = function () {
  return this.mz_1;
};
protoOf(sam$kotlin_Comparator$0_6).equals = function (other) {
  var tmp;
  if (!(other == null) ? isInterface(other, Comparator) : false) {
    var tmp_0;
    if (!(other == null) ? isInterface(other, FunctionAdapter) : false) {
      tmp_0 = equals(this.p1(), other.p1());
    } else {
      tmp_0 = false;
    }
    tmp = tmp_0;
  } else {
    tmp = false;
  }
  return tmp;
};
protoOf(sam$kotlin_Comparator$0_6).hashCode = function () {
  return hashCode_0(this.p1());
};
function SongRecords$encode$lambda(it) {
  return it.z() + '\t' + it.a1().zv() + '\n';
}
function SongRecords$canonical$lambda(a, b) {
  // Inline function 'kotlin.comparisons.compareValuesBy' call
  var tmp = a.z();
  var tmp$ret$2 = b.z();
  return compareValues(tmp, tmp$ret$2);
}
function SongRecords$canonical$lambda_0(it) {
  return it.z() + '\t' + it.a1().zv() + '\n';
}
function SongRecords() {
}
protoOf(SongRecords).oy = function (text, now) {
  var out = LinkedHashMap_init_$Create$();
  var _iterator__ex2g4s = split(text, charArrayOf([_Char___init__impl__6a9atx(10)])).j();
  $l$loop_0: while (_iterator__ex2g4s.k()) {
    var l = _iterator__ex2g4s.l();
    var i = indexOf_1(l, _Char___init__impl__6a9atx(9));
    if (i <= 0)
      continue $l$loop_0;
    var tmp0_elvis_lhs = Companion_getInstance_16().oy(substring_0(l, i + 1 | 0), now);
    var tmp;
    if (tmp0_elvis_lhs == null) {
      continue $l$loop_0;
    } else {
      tmp = tmp0_elvis_lhs;
    }
    var r = tmp;
    var k = substring(l, 0, i);
    var tmp1_safe_receiver = out.c1(k);
    var tmp2_elvis_lhs = tmp1_safe_receiver == null ? null : tmp1_safe_receiver.gz(r);
    // Inline function 'kotlin.collections.set' call
    var value = tmp2_elvis_lhs == null ? r : tmp2_elvis_lhs;
    out.r2(k, value);
  }
  return out;
};
protoOf(SongRecords).nz = function (text, now, $super) {
  now = now === VOID ? new Long(0, 0) : now;
  return $super === VOID ? this.oy(text, now) : $super.oy.call(this, text, now);
};
protoOf(SongRecords).oz = function (all) {
  var tmp = all.e1();
  return joinToString_0(tmp, '', VOID, VOID, VOID, VOID, SongRecords$encode$lambda);
};
protoOf(SongRecords).pz = function (a, b, now) {
  var out = this.oy(a, now);
  // Inline function 'kotlin.collections.iterator' call
  var _iterator__ex2g4s = this.oy(b, now).e1().j();
  while (_iterator__ex2g4s.k()) {
    var _destruct__k2r9zo = _iterator__ex2g4s.l();
    // Inline function 'kotlin.collections.component1' call
    var k = _destruct__k2r9zo.z();
    // Inline function 'kotlin.collections.component2' call
    var r = _destruct__k2r9zo.a1();
    var tmp0_safe_receiver = out.c1(k);
    var tmp1_elvis_lhs = tmp0_safe_receiver == null ? null : tmp0_safe_receiver.gz(r);
    // Inline function 'kotlin.collections.set' call
    var value = tmp1_elvis_lhs == null ? r : tmp1_elvis_lhs;
    out.r2(k, value);
  }
  return this.oz(out);
};
protoOf(SongRecords).qz = function (all) {
  // Inline function 'kotlin.collections.sortedBy' call
  var this_0 = all.e1();
  // Inline function 'kotlin.comparisons.compareBy' call
  var tmp = SongRecords$canonical$lambda;
  var tmp$ret$1 = new sam$kotlin_Comparator$0_6(tmp);
  var tmp_0 = sortedWith(this_0, tmp$ret$1);
  return joinToString_0(tmp_0, '', VOID, VOID, VOID, VOID, SongRecords$canonical$lambda_0);
};
protoOf(SongRecords).rz = function (text) {
  var tmp0 = split(text, charArrayOf([_Char___init__impl__6a9atx(10)]));
  var tmp$ret$0;
  $l$block: {
    // Inline function 'kotlin.collections.count' call
    var tmp;
    if (isInterface(tmp0, Collection)) {
      tmp = tmp0.o();
    } else {
      tmp = false;
    }
    if (tmp) {
      tmp$ret$0 = 0;
      break $l$block;
    }
    var count = 0;
    var _iterator__ex2g4s = tmp0.j();
    while (_iterator__ex2g4s.k()) {
      var element = _iterator__ex2g4s.l();
      var i = indexOf_1(element, _Char___init__impl__6a9atx(9));
      var tmp_0;
      // Inline function 'kotlin.text.isNotBlank' call
      if (!isBlank(element)) {
        tmp_0 = i <= 0 || Companion_getInstance_16().py(substring_0(element, i + 1 | 0)) == null;
      } else {
        tmp_0 = false;
      }
      if (tmp_0) {
        count = count + 1 | 0;
        checkCountOverflow(count);
      }
    }
    tmp$ret$0 = count;
  }
  return tmp$ret$0;
};
protoOf(SongRecords).sz = function (local, fetched, now) {
  // Inline function 'kotlin.text.orEmpty' call
  var cloudText = fetched == null ? '' : fetched;
  if (this.rz(cloudText) > 0 || this.rz(local) > 0)
    return new SyncResult(local, false, 'nyere');
  var cloud = this.oy(cloudText, now);
  var merged = LinkedHashMap_init_$Create$_0(cloud);
  // Inline function 'kotlin.collections.iterator' call
  var _iterator__ex2g4s = this.oy(local, now).e1().j();
  while (_iterator__ex2g4s.k()) {
    var _destruct__k2r9zo = _iterator__ex2g4s.l();
    // Inline function 'kotlin.collections.component1' call
    var k = _destruct__k2r9zo.z();
    // Inline function 'kotlin.collections.component2' call
    var r = _destruct__k2r9zo.a1();
    var tmp0_safe_receiver = merged.c1(k);
    var tmp1_elvis_lhs = tmp0_safe_receiver == null ? null : tmp0_safe_receiver.gz(r);
    // Inline function 'kotlin.collections.set' call
    var value = tmp1_elvis_lhs == null ? r : tmp1_elvis_lhs;
    merged.r2(k, value);
  }
  var text = this.qz(merged);
  return new SyncResult(text, !(text === this.qz(cloud)), null);
};
protoOf(SongRecords).tz = function (all) {
  // Inline function 'kotlin.collections.filter' call
  // Inline function 'kotlin.collections.filterTo' call
  var destination = LinkedHashMap_init_$Create$();
  // Inline function 'kotlin.collections.iterator' call
  var _iterator__ex2g4s = all.e1().j();
  while (_iterator__ex2g4s.k()) {
    var element = _iterator__ex2g4s.l();
    var tmp0_safe_receiver = element.a1().ry_1;
    if ((tmp0_safe_receiver == null ? null : tmp0_safe_receiver.jj_1) === true) {
      destination.r2(element.z(), element.a1());
    }
  }
  // Inline function 'kotlin.collections.map' call
  var this_0 = destination.d1();
  // Inline function 'kotlin.collections.mapTo' call
  var destination_0 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
  var _iterator__ex2g4s_0 = this_0.j();
  while (_iterator__ex2g4s_0.k()) {
    var item = _iterator__ex2g4s_0.l();
    var tmp$ret$6 = substringBeforeLast(item, _Char___init__impl__6a9atx(124));
    destination_0.i(tmp$ret$6);
  }
  return toSet_0(destination_0).m();
};
var SongRecords_instance;
function SongRecords_getInstance() {
  return SongRecords_instance;
}
function VocalStartAligner() {
  this.uz_1 = 0;
  this.vz_1 = false;
  this.wz_1 = new Long(-1, -1);
  this.xz_1 = new Long(-1, -1);
  this.yz_1 = new Long(-1, -1);
  this.zz_1 = false;
}
protoOf(VocalStartAligner).jb = function () {
  this.uz_1 = 0;
  this.vz_1 = false;
  this.wz_1 = new Long(-1, -1);
  this.xz_1 = new Long(-1, -1);
  this.yz_1 = new Long(-1, -1);
  this.zz_1 = false;
};
protoOf(VocalStartAligner).a10 = function (positionMs, firstLineMs, vocal, vocalHit, screech) {
  if (this.vz_1 || compare(firstLineMs, new Long(0, 0)) < 0)
    return this.uz_1;
  if (compare(this.yz_1, new Long(0, 0)) >= 0 && compare(abs_0(subtract(positionMs, this.yz_1)), new Long(1500, 0)) > 0) {
    this.vz_1 = true;
    return this.uz_1;
  }
  this.yz_1 = positionMs;
  var hit = vocalHit >= 0.8;
  var credible = vocal >= 0.35 && screech < 0.25;
  var onset = hit && !this.zz_1 && credible;
  this.zz_1 = hit;
  if (compare(positionMs, subtract(firstLineMs, new Long(600, 0))) < 0)
    return this.uz_1;
  if (compare(positionMs, add(firstLineMs, new Long(4500, 0))) > 0) {
    this.vz_1 = true;
    return this.uz_1;
  }
  if (compare(positionMs, add(firstLineMs, new Long(350, 0))) <= 0 && credible && (onset || vocal >= 0.6)) {
    this.vz_1 = true;
    return this.uz_1;
  }
  if (compare(positionMs, add(firstLineMs, new Long(350, 0))) < 0)
    return this.uz_1;
  if (compare(this.wz_1, new Long(0, 0)) < 0) {
    if (onset)
      this.wz_1 = positionMs;
    return this.uz_1;
  }
  if (vocal >= 0.65 && screech < 0.25) {
    if (compare(this.xz_1, new Long(0, 0)) < 0)
      this.xz_1 = positionMs;
  } else
    this.xz_1 = new Long(-1, -1);
  var tmp;
  if (onset) {
    var containsArg = subtract(positionMs, this.wz_1);
    tmp = compare(new Long(120, 0), containsArg) <= 0 ? compare(containsArg, new Long(1200, 0)) <= 0 : false;
  } else {
    tmp = false;
  }
  var secondOnset = tmp;
  var sustainedVoice = compare(this.xz_1, new Long(0, 0)) >= 0 && compare(subtract(positionMs, this.xz_1), new Long(250, 0)) >= 0;
  if (secondOnset || sustainedVoice) {
    this.uz_1 = convertToInt(coerceIn(subtract(this.wz_1, firstLineMs), new Long(0, 0), new Long(4000, 0)));
    this.vz_1 = true;
  } else if (compare(subtract(positionMs, this.wz_1), new Long(1200, 0)) > 0) {
    this.wz_1 = new Long(-1, -1);
    this.xz_1 = new Long(-1, -1);
  }
  return this.uz_1;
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
  this.b10_1 = kick;
  this.c10_1 = spike;
  this.d10_1 = particles;
  this.e10_1 = shake;
  this.f10_1 = strobe;
  this.g10_1 = swayX;
  this.h10_1 = swayRot;
  this.i10_1 = bounceY;
  this.j10_1 = warmth;
}
protoOf(GenreLook).toString = function () {
  return 'GenreLook(kick=' + this.b10_1 + ', spike=' + this.c10_1 + ', particles=' + this.d10_1 + ', shake=' + this.e10_1 + ', strobe=' + this.f10_1 + ', swayX=' + this.g10_1 + ', swayRot=' + this.h10_1 + ', bounceY=' + this.i10_1 + ', warmth=' + this.j10_1 + ')';
};
protoOf(GenreLook).hashCode = function () {
  var result = this.b10_1 == null ? 0 : getNumberHashCode(this.b10_1);
  result = imul_0(result, 31) + getNumberHashCode(this.c10_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.d10_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.e10_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.f10_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.g10_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.h10_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.i10_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.j10_1) | 0;
  return result;
};
protoOf(GenreLook).equals = function (other) {
  if (this === other)
    return true;
  if (!(other instanceof GenreLook))
    return false;
  if (!equals(this.b10_1, other.b10_1))
    return false;
  if (!equals(this.c10_1, other.c10_1))
    return false;
  if (!equals(this.d10_1, other.d10_1))
    return false;
  if (!equals(this.e10_1, other.e10_1))
    return false;
  if (!equals(this.f10_1, other.f10_1))
    return false;
  if (!equals(this.g10_1, other.g10_1))
    return false;
  if (!equals(this.h10_1, other.h10_1))
    return false;
  if (!equals(this.i10_1, other.i10_1))
    return false;
  if (!equals(this.j10_1, other.j10_1))
    return false;
  return true;
};
function GenreRules() {
  this.k10_1 = 0.25;
}
protoOf(GenreRules).l10 = function (f, now) {
  var p = f.lc_1;
  if (p <= 0.0 || compare(f.kc_1, new Long(0, 0)) <= 0 || toNumber(subtract(now, f.kc_1)) > p * 2.0)
    return null;
  // Inline function 'kotlin.Long.div' call
  var this_0 = subtract(now, f.kc_1);
  return (toNumber(this_0) / p % 1.0 + 1.0) % 1.0;
};
protoOf(GenreRules).m10 = function (f, now) {
  var tmp0_safe_receiver = this.l10(f, now);
  var tmp;
  if (tmp0_safe_receiver == null) {
    tmp = null;
  } else {
    // Inline function 'kotlin.let' call
    tmp = ((f.jc_1 % 2 | 0) + tmp0_safe_receiver) / 2.0;
  }
  return tmp;
};
protoOf(GenreRules).n10 = function (genre, edm, f, halfPulse, fullPulse, now) {
  var tmp;
  switch (genre.g1_1) {
    case 1:
      var strong = coerceIn_0((f.pb_1 - 0.55) / 0.3, 0.0, 1.0) * coerceAtMost_0(0.5 + f.cc_1, 1.0);
      tmp = new GenreLook((halfPulse == null ? f.qb_1 : halfPulse) * strong, VOID, 1.0 + 0.6 * f.wb_1, VOID, 0.0);
      break;
    case 6:
      var ph = this.m10(f, now);
      var tmp_0;
      if (ph == null) {
        tmp_0 = 0.0;
      } else {
        // Inline function 'kotlin.math.sin' call
        var x = 2.0 * 3.141592653589793 * ph;
        tmp_0 = Math.sin(x) * (0.6 + 0.4 * coerceIn_0(f.pc_1, 0.0, 1.0));
      }

      var s = tmp_0;
      var tmp2_swayRot = 0.5 * s;
      tmp = new GenreLook(VOID, VOID, VOID, 0.0, 0.0, s, tmp2_swayRot, VOID, 1.0);
      break;
    case 7:
      var ph_0 = this.m10(f, now);
      var tmp4_bounceY = fullPulse == null ? f.qb_1 : fullPulse;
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
      tmp = edm == null ? new GenreLook() : new GenreLook(edm.r10_1 ? halfPulse : null, edm.u10_1, edm.s10_1, edm.t10_1, edm.v10_1);
      break;
    default:
      tmp = new GenreLook();
      break;
  }
  return tmp;
};
protoOf(GenreRules).w10 = function (strength) {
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
  return tmp.o6(_this__u8e3s4, fmt$lambda(args, i));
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
    var plus = m.l7().n(1) === '+';
    var digits = toIntOrNull(m.l7().n(2));
    var tmp;
    switch (m.l7().n(3)) {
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
function rec($this, text) {
  var tmp;
  if (text == null) {
    tmp = null;
  } else {
    // Inline function 'kotlin.let' call
    tmp = Companion_getInstance_16().py(text);
  }
  var tmp1_elvis_lhs = tmp;
  return tmp1_elvis_lhs == null ? new SongRecord() : tmp1_elvis_lhs;
}
function pieces($this, at, parts, untilMs) {
  // Inline function 'kotlin.collections.mapNotNull' call
  var tmp0 = get_indices_1(at);
  // Inline function 'kotlin.collections.mapNotNullTo' call
  var destination = ArrayList_init_$Create$();
  // Inline function 'kotlin.collections.forEach' call
  var inductionVariable = tmp0.a9_1;
  var last = tmp0.b9_1;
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
            if (element_0.f1_1 === removeSuffix(name, '!')) {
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
        // Inline function 'kotlin.takeIf' call
        var this_0 = new MapPart(numberToLong(at[tmp0_0]), end, part, fake);
        var tmp_0;
        if (compare(this_0.yu_1, this_0.xu_1) > 0) {
          tmp_0 = this_0;
        } else {
          tmp_0 = null;
        }
        tmp$ret$4 = tmp_0;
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
  return destination;
}
function _get_strength__jhduay($this) {
  var tmp0_elvis_lhs = $this.u11_1;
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
  this.x10_1 = new PcmFft(fftSize);
  this.y10_1 = new HardstyleAudio();
  this.z10_1 = new GenreDetector();
  this.a11_1 = new HardstyleStructure();
  this.b11_1 = new SongListener();
  this.c11_1 = new HardstyleStructure();
  this.d11_1 = new SongMapRecorder();
  this.e11_1 = new HardSubDetector();
  this.f11_1 = new BeatClock();
  this.g11_1 = new BeatClock();
  this.h11_1 = new FlashBudget();
  this.i11_1 = Random_0(7);
  this.j11_1 = new HardstyleFrame();
  this.k11_1 = new Long(0, 0);
  this.l11_1 = new HardstyleFrame();
  this.m11_1 = new Float32Array(48);
  this.n11_1 = 0.0;
  this.o11_1 = new OrbGeometry();
  this.p11_1 = new Float32Array(96);
  this.q11_1 = 0.0;
  this.r11_1 = 0.0;
  this.s11_1 = 0.0;
  this.t11_1 = 1.0;
  this.u11_1 = null;
  this.v11_1 = null;
  this.w11_1 = HardSub_RAW_getInstance();
  this.x11_1 = 0.0;
  this.y11_1 = SongPart_INTRO_getInstance();
  this.z11_1 = new Long(0, 0);
  this.a12_1 = false;
  this.b12_1 = new Long(-10000, -1);
  this.c12_1 = new Long(-10000, -1);
  this.d12_1 = 0;
  this.e12_1 = new PartySettings();
  this.f12_1 = 0.0;
  this.genre = 'HARDSTYLE';
  this.genreLabel = Genre_HARDSTYLE_getInstance().ad_1;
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
  this.g12_1 = 0.0;
  this.hearing = false;
  this.coverScale = 1.0;
  this.h12_1 = new KokoShow();
}
protoOf(WebPartyEngine).i12 = function () {
  return this.x10_1.gs_1;
};
protoOf(WebPartyEngine).j12 = function () {
  return this.genre;
};
protoOf(WebPartyEngine).k12 = function () {
  return this.genreLabel;
};
protoOf(WebPartyEngine).l12 = function () {
  return this.genreAnnouncedAt;
};
protoOf(WebPartyEngine).m12 = function () {
  return this.partName;
};
protoOf(WebPartyEngine).n12 = function () {
  return this.partLabel;
};
protoOf(WebPartyEngine).o12 = function () {
  return this.partLabelAt;
};
protoOf(WebPartyEngine).p12 = function () {
  return this.vibe;
};
protoOf(WebPartyEngine).q12 = function () {
  return this.vibeLive;
};
protoOf(WebPartyEngine).r12 = function () {
  return this.vibeAuto;
};
protoOf(WebPartyEngine).s12 = function () {
  return this.rockness;
};
protoOf(WebPartyEngine).t12 = function () {
  return this.phaseLevel;
};
protoOf(WebPartyEngine).u12 = function () {
  return this.visualTime;
};
protoOf(WebPartyEngine).v12 = function () {
  return this.audioIntensity;
};
protoOf(WebPartyEngine).w12 = function () {
  return this.dropLook;
};
protoOf(WebPartyEngine).x12 = function () {
  return this.warmth;
};
protoOf(WebPartyEngine).y12 = function () {
  return this.dip;
};
protoOf(WebPartyEngine).z12 = function () {
  return this.dropHit;
};
protoOf(WebPartyEngine).a13 = function () {
  return this.breath;
};
protoOf(WebPartyEngine).b13 = function () {
  return this.grade;
};
protoOf(WebPartyEngine).c13 = function () {
  return this.shakeX;
};
protoOf(WebPartyEngine).d13 = function () {
  return this.shakeY;
};
protoOf(WebPartyEngine).e13 = function () {
  return this.shakeRotation;
};
protoOf(WebPartyEngine).f13 = function () {
  return this.bounceY;
};
protoOf(WebPartyEngine).g13 = function () {
  return this.aberration;
};
protoOf(WebPartyEngine).bs = function () {
  return this.strobe;
};
protoOf(WebPartyEngine).h13 = function () {
  return this.strobeColor;
};
protoOf(WebPartyEngine).i13 = function () {
  return this.heavyFlash;
};
protoOf(WebPartyEngine).j13 = function () {
  return this.partyHit;
};
protoOf(WebPartyEngine).k13 = function () {
  return this.subGlow;
};
protoOf(WebPartyEngine).l13 = function () {
  return this.screechTint;
};
protoOf(WebPartyEngine).m13 = function () {
  return this.flashesPerSecond;
};
protoOf(WebPartyEngine).n13 = function () {
  return this.spike;
};
protoOf(WebPartyEngine).o13 = function () {
  return this.particles;
};
protoOf(WebPartyEngine).p13 = function () {
  return this.shakeAmount;
};
protoOf(WebPartyEngine).q13 = function () {
  return this.strobeAmount;
};
protoOf(WebPartyEngine).r13 = function () {
  return this.density;
};
protoOf(WebPartyEngine).s13 = function () {
  return this.softness;
};
protoOf(WebPartyEngine).t13 = function () {
  return this.dropOn;
};
protoOf(WebPartyEngine).u13 = function () {
  return this.particleDrift;
};
protoOf(WebPartyEngine).v13 = function () {
  return 60;
};
protoOf(WebPartyEngine).w13 = function () {
  return 120;
};
protoOf(WebPartyEngine).zr = function () {
  return convertToInt(this.e12_1.zr());
};
protoOf(WebPartyEngine).x13 = function () {
  // Inline function 'kotlin.collections.map' call
  var this_0 = get_entries_1();
  // Inline function 'kotlin.collections.mapTo' call
  var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
  var _iterator__ex2g4s = this_0.j();
  while (_iterator__ex2g4s.k()) {
    var item = _iterator__ex2g4s.l();
    var tmp$ret$2 = item.lr_1;
    destination.i(tmp$ret$2);
  }
  // Inline function 'kotlin.collections.toTypedArray' call
  return copyToArray(destination);
};
protoOf(WebPartyEngine).setPartyFx = function (key, value) {
  var tmp0_safe_receiver = Companion_instance_12.ir(key);
  if (tmp0_safe_receiver == null)
    null;
  else {
    // Inline function 'kotlin.let' call
    this.e12_1.vr(tmp0_safe_receiver, value);
  }
};
protoOf(WebPartyEngine).partyFx = function (key) {
  var tmp0_safe_receiver = Companion_instance_12.ir(key);
  var tmp;
  if (tmp0_safe_receiver == null) {
    tmp = null;
  } else {
    // Inline function 'kotlin.let' call
    tmp = this.e12_1.ur(tmp0_safe_receiver);
  }
  var tmp1_elvis_lhs = tmp;
  return tmp1_elvis_lhs == null ? 1.0 : tmp1_elvis_lhs;
};
protoOf(WebPartyEngine).partyFxDefault = function (key) {
  var tmp0_safe_receiver = Companion_instance_12.ir(key);
  var tmp1_elvis_lhs = tmp0_safe_receiver == null ? null : tmp0_safe_receiver.pr_1;
  return tmp1_elvis_lhs == null ? 1.0 : tmp1_elvis_lhs;
};
protoOf(WebPartyEngine).resetPartyFx = function () {
  return this.e12_1.jb();
};
protoOf(WebPartyEngine).partyFxFromSlider = function (key, position) {
  var tmp0_safe_receiver = Companion_instance_12.ir(key);
  var tmp1_elvis_lhs = tmp0_safe_receiver == null ? null : tmp0_safe_receiver.rr(position);
  return tmp1_elvis_lhs == null ? 1.0 : tmp1_elvis_lhs;
};
protoOf(WebPartyEngine).partyFxToSlider = function (key, value) {
  var tmp0_safe_receiver = Companion_instance_12.ir(key);
  var tmp1_elvis_lhs = tmp0_safe_receiver == null ? null : tmp0_safe_receiver.sr(value);
  return tmp1_elvis_lhs == null ? 0.5 : tmp1_elvis_lhs;
};
protoOf(WebPartyEngine).y13 = function (value, key) {
  return partyFxText(value, Companion_instance_12.ir(key));
};
protoOf(WebPartyEngine).partyFxText = function (value, key, $super) {
  key = key === VOID ? '' : key;
  return $super === VOID ? this.y13(value, key) : $super.y13.call(this, value, key);
};
protoOf(WebPartyEngine).z13 = function () {
  return this.edgeGlow;
};
protoOf(WebPartyEngine).a14 = function () {
  return 0.03;
};
protoOf(WebPartyEngine).b14 = function () {
  return 32.0;
};
protoOf(WebPartyEngine).c14 = function () {
  return 3.4;
};
protoOf(WebPartyEngine).d14 = function () {
  return 2.5;
};
protoOf(WebPartyEngine).e14 = function () {
  return 0.12;
};
protoOf(WebPartyEngine).f14 = function () {
  return 0.3;
};
protoOf(WebPartyEngine).g14 = function () {
  return 0.1;
};
protoOf(WebPartyEngine).h14 = function () {
  return 0.3;
};
protoOf(WebPartyEngine).i14 = function () {
  return 40.0;
};
protoOf(WebPartyEngine).j14 = function () {
  return 24.0;
};
protoOf(WebPartyEngine).k14 = function () {
  return 0.42;
};
protoOf(WebPartyEngine).l14 = function () {
  return 4.0;
};
protoOf(WebPartyEngine).m14 = function () {
  return 16.0;
};
protoOf(WebPartyEngine).n14 = function () {
  return 7;
};
protoOf(WebPartyEngine).o14 = function () {
  return 3;
};
protoOf(WebPartyEngine).p14 = function () {
  return 0.3;
};
protoOf(WebPartyEngine).q14 = function () {
  return 0.35;
};
protoOf(WebPartyEngine).r14 = function () {
  return 0.6;
};
protoOf(WebPartyEngine).s14 = function () {
  return 0.09;
};
protoOf(WebPartyEngine).t14 = function () {
  return 0.45;
};
protoOf(WebPartyEngine).u14 = function () {
  return 0.3;
};
protoOf(WebPartyEngine).v14 = function () {
  return 1900;
};
protoOf(WebPartyEngine).w14 = function () {
  return 0.75;
};
protoOf(WebPartyEngine).xr = function () {
  return this.e12_1.xr();
};
protoOf(WebPartyEngine).yr = function () {
  return this.e12_1.yr();
};
protoOf(WebPartyEngine).wr = function () {
  return this.e12_1.wr();
};
protoOf(WebPartyEngine).x14 = function () {
  return 0.6;
};
protoOf(WebPartyEngine).y14 = function () {
  return 0.5;
};
protoOf(WebPartyEngine).z14 = function () {
  return 0.72;
};
protoOf(WebPartyEngine).a15 = function () {
  return 1.2;
};
protoOf(WebPartyEngine).b15 = function () {
  return 0.96;
};
protoOf(WebPartyEngine).c15 = function () {
  return 1.25;
};
protoOf(WebPartyEngine).d15 = function () {
  return 12.0;
};
protoOf(WebPartyEngine).e15 = function () {
  return 1.2;
};
protoOf(WebPartyEngine).f15 = function () {
  return 0.22;
};
protoOf(WebPartyEngine).g15 = function () {
  return 0.85;
};
protoOf(WebPartyEngine).h15 = function () {
  return 0.3;
};
protoOf(WebPartyEngine).i15 = function () {
  return 0.17;
};
protoOf(WebPartyEngine).j15 = function () {
  return 0.7;
};
protoOf(WebPartyEngine).k15 = function () {
  return 0.35;
};
protoOf(WebPartyEngine).l15 = function () {
  return 0.3;
};
protoOf(WebPartyEngine).m15 = function () {
  return 0.45;
};
protoOf(WebPartyEngine).n15 = function () {
  return 8;
};
protoOf(WebPartyEngine).o15 = function () {
  return 0.72;
};
protoOf(WebPartyEngine).p15 = function () {
  return 0.35;
};
protoOf(WebPartyEngine).q15 = function () {
  return 0.5;
};
protoOf(WebPartyEngine).r15 = function () {
  return 0.04;
};
protoOf(WebPartyEngine).s15 = function () {
  return 2.2;
};
protoOf(WebPartyEngine).t15 = function () {
  return 7.0;
};
protoOf(WebPartyEngine).u15 = function () {
  return 3.0;
};
protoOf(WebPartyEngine).v15 = function () {
  return 9;
};
protoOf(WebPartyEngine).w15 = function () {
  return 0.25;
};
protoOf(WebPartyEngine).x15 = function () {
  return 9.0;
};
protoOf(WebPartyEngine).y15 = function () {
  return 1.0;
};
protoOf(WebPartyEngine).z15 = function () {
  return 0.9;
};
protoOf(WebPartyEngine).auraLayerAlpha = function (layer) {
  return auraLayerAlpha(layer, this.e12_1.es());
};
protoOf(WebPartyEngine).auraLayerColorShift = function (layer) {
  return auraLayerColorShift(layer);
};
protoOf(WebPartyEngine).auraLayerDrift = function (layer) {
  return auraLayerDrift(layer);
};
protoOf(WebPartyEngine).a16 = function () {
  return 2;
};
protoOf(WebPartyEngine).b16 = function () {
  return 11.0;
};
protoOf(WebPartyEngine).c16 = function () {
  return 16775404;
};
protoOf(WebPartyEngine).d16 = function () {
  return 0.22;
};
protoOf(WebPartyEngine).e16 = function () {
  return 0.33;
};
protoOf(WebPartyEngine).f16 = function () {
  return 56;
};
protoOf(WebPartyEngine).g16 = function () {
  return 1.3;
};
protoOf(WebPartyEngine).h16 = function () {
  return auraBloomBlurDp(this.e12_1.es());
};
protoOf(WebPartyEngine).i16 = function () {
  return 9.0;
};
protoOf(WebPartyEngine).j16 = function () {
  return 2.5;
};
protoOf(WebPartyEngine).k16 = function () {
  return 1;
};
protoOf(WebPartyEngine).l16 = function () {
  return auraBloomBackAlpha(this.e12_1.es());
};
protoOf(WebPartyEngine).m16 = function () {
  return auraBloomBackOpen(this.e12_1.es());
};
protoOf(WebPartyEngine).n16 = function () {
  return 0;
};
protoOf(WebPartyEngine).o16 = function () {
  return 0.45;
};
protoOf(WebPartyEngine).p16 = function () {
  return 0.25;
};
protoOf(WebPartyEngine).q16 = function () {
  return 0.6;
};
protoOf(WebPartyEngine).r16 = function () {
  return 4.0;
};
protoOf(WebPartyEngine).s16 = function () {
  return 0.85999995;
};
protoOf(WebPartyEngine).t16 = function () {
  return this.hearing;
};
protoOf(WebPartyEngine).u16 = function () {
  return this.b11_1.zs_1.f1_1;
};
protoOf(WebPartyEngine).v16 = function () {
  return this.b11_1.dt_1;
};
protoOf(WebPartyEngine).w16 = function () {
  return this.b11_1.et_1;
};
protoOf(WebPartyEngine).x16 = function () {
  return this.b11_1.ft_1;
};
protoOf(WebPartyEngine).y16 = function () {
  return this.b11_1.it_1;
};
protoOf(WebPartyEngine).z16 = function () {
  return this.b11_1.lt_1;
};
protoOf(WebPartyEngine).a17 = function () {
  return this.b11_1.gt_1;
};
protoOf(WebPartyEngine).b17 = function () {
  return this.b11_1.wu();
};
protoOf(WebPartyEngine).vu = function () {
  return this.b11_1.vu();
};
protoOf(WebPartyEngine).c17 = function () {
  return this.b11_1.kt_1;
};
protoOf(WebPartyEngine).d17 = function () {
  return this.b11_1.ht_1;
};
protoOf(WebPartyEngine).e17 = function () {
  return this.b11_1.ot_1;
};
protoOf(WebPartyEngine).f17 = function () {
  // Inline function 'kotlin.collections.toTypedArray' call
  var this_0 = get_LISTENER_FEATURES();
  return copyToArray(this_0);
};
protoOf(WebPartyEngine).g17 = function () {
  return this.b11_1.jt_1;
};
protoOf(WebPartyEngine).h17 = function () {
  var tmp = 0;
  var tmp_0 = BuildUpModel_getInstance().m();
  var tmp_1 = new Float32Array(tmp_0);
  while (tmp < tmp_0) {
    var tmp_2 = tmp;
    tmp_1[tmp_2] = BuildUpModel_getInstance().la(this.b11_1.jt_1, tmp_2);
    tmp = tmp + 1 | 0;
  }
  return tmp_1;
};
protoOf(WebPartyEngine).i17 = function () {
  return BuildUpModel_getInstance().ma();
};
protoOf(WebPartyEngine).j17 = function () {
  var tmp = 0;
  var tmp_0 = BuildUpModel_getInstance().m();
  var tmp_1 = new Float32Array(tmp_0);
  while (tmp < tmp_0) {
    var tmp_2 = tmp;
    tmp_1[tmp_2] = BuildUpModel_getInstance().na(tmp_2);
    tmp = tmp + 1 | 0;
  }
  return tmp_1;
};
protoOf(WebPartyEngine).k17 = function () {
  var tmp = 0;
  var tmp_0 = BuildUpModel_getInstance().m();
  var tmp_1 = new Float32Array(tmp_0);
  while (tmp < tmp_0) {
    var tmp_2 = tmp;
    tmp_1[tmp_2] = BuildUpModel_getInstance().oa(tmp_2);
    tmp = tmp + 1 | 0;
  }
  return tmp_1;
};
protoOf(WebPartyEngine).l17 = function () {
  var tmp = 0;
  var tmp_0 = BuildUpModel_getInstance().m();
  var tmp_1 = new Float32Array(tmp_0);
  while (tmp < tmp_0) {
    var tmp_2 = tmp;
    tmp_1[tmp_2] = BuildUpModel_getInstance().pa(tmp_2);
    tmp = tmp + 1 | 0;
  }
  return tmp_1;
};
protoOf(WebPartyEngine).m17 = function () {
  // Inline function 'kotlin.collections.toTypedArray' call
  var this_0 = BuildUpModel_getInstance().ga_1;
  return copyToArray(this_0);
};
protoOf(WebPartyEngine).n17 = function () {
  return this.a11_1.zf_1.gf_1;
};
protoOf(WebPartyEngine).o17 = function () {
  return this.a11_1.zf_1.bf_1;
};
protoOf(WebPartyEngine).p17 = function () {
  return this.a11_1.zf_1.df_1;
};
protoOf(WebPartyEngine).q17 = function () {
  return this.l11_1.pb_1;
};
protoOf(WebPartyEngine).r17 = function () {
  return this.l11_1.qb_1;
};
protoOf(WebPartyEngine).s17 = function () {
  return this.l11_1.rb_1;
};
protoOf(WebPartyEngine).t17 = function () {
  return this.l11_1.sb_1;
};
protoOf(WebPartyEngine).u17 = function () {
  return this.l11_1.tb_1;
};
protoOf(WebPartyEngine).v17 = function () {
  return this.l11_1.ub_1;
};
protoOf(WebPartyEngine).w17 = function () {
  return this.l11_1.wb_1;
};
protoOf(WebPartyEngine).x17 = function () {
  return this.l11_1.xb_1;
};
protoOf(WebPartyEngine).y17 = function () {
  return this.l11_1.yb_1;
};
protoOf(WebPartyEngine).z17 = function () {
  return this.l11_1.ac_1;
};
protoOf(WebPartyEngine).a18 = function () {
  return this.l11_1.bc_1;
};
protoOf(WebPartyEngine).b18 = function () {
  return this.l11_1.cc_1;
};
protoOf(WebPartyEngine).c18 = function () {
  return this.l11_1.ec_1;
};
protoOf(WebPartyEngine).d18 = function () {
  return this.l11_1.qc_1;
};
protoOf(WebPartyEngine).e18 = function () {
  return this.l11_1.rc_1;
};
protoOf(WebPartyEngine).f18 = function () {
  return this.l11_1.zb_1;
};
protoOf(WebPartyEngine).g18 = function () {
  return this.m11_1;
};
protoOf(WebPartyEngine).h18 = function () {
  return this.coverScale;
};
protoOf(WebPartyEngine).i18 = function () {
  return this.h12_1.qo();
};
protoOf(WebPartyEngine).ro = function () {
  return this.h12_1.ro();
};
protoOf(WebPartyEngine).j18 = function () {
  return this.h12_1.so();
};
protoOf(WebPartyEngine).k18 = function () {
  return 194;
};
protoOf(WebPartyEngine).l18 = function () {
  return this.h12_1.rn_1;
};
protoOf(WebPartyEngine).m18 = function () {
  return this.h12_1.pn_1.f1_1;
};
protoOf(WebPartyEngine).n18 = function () {
  return 144;
};
protoOf(WebPartyEngine).o18 = function () {
  return this.h12_1.oo();
};
protoOf(WebPartyEngine).p18 = function () {
  return this.h12_1.qn_1;
};
protoOf(WebPartyEngine).q18 = function () {
  return this.h12_1.po();
};
protoOf(WebPartyEngine).resetKoko = function (quick) {
  this.h12_1 = quick ? new KokoShow(new Long(2000, 0)) : new KokoShow();
};
protoOf(WebPartyEngine).updateKoko = function (nowMs, playing) {
  var now = numberToLong(nowMs);
  return this.h12_1.to(new KokoInput(now, playing, this.genre === 'HARDSTYLE', this.a11_1.vf_1, this.a11_1.oj(), this.b11_1.it_1, compare(subtract(now, this.k11_1), new Long(300, 0)) < 0 ? this.j11_1.qb_1 : 0.0, this.kick, this.heavy, this.bpm));
};
protoOf(WebPartyEngine).r18 = function () {
  return this.o11_1.lp_1;
};
protoOf(WebPartyEngine).s18 = function () {
  return this.o11_1.pp_1;
};
protoOf(WebPartyEngine).t18 = function () {
  return this.o11_1.qp_1;
};
protoOf(WebPartyEngine).setOrbSize = function (side, cornerRadius) {
  this.q11_1 = side;
  this.r11_1 = cornerRadius;
};
protoOf(WebPartyEngine).orbPoints = function (layer) {
  return this.o11_1.fr(layer);
};
protoOf(WebPartyEngine).orbCurves = function (layer) {
  return this.o11_1.gr(layer);
};
protoOf(WebPartyEngine).orbAlpha = function (layer) {
  return this.o11_1.hr(layer);
};
protoOf(WebPartyEngine).u18 = function () {
  return this.o11_1.sp_1;
};
protoOf(WebPartyEngine).pushPcm = function (samples, rateHz, nowMs) {
  var now = numberToLong(nowMs);
  var fft = this.x10_1.ns(samples, rateHz);
  this.j11_1 = this.y10_1.qm(fft, rateHz, now);
  this.k11_1 = now;
  return fft;
};
protoOf(WebPartyEngine).newTrack = function (nowMs) {
  this.resetKoko(false);
  var now = numberToLong(nowMs);
  this.y10_1.jb();
  this.o11_1.dr();
  this.s11_1 = 0.0;
  this.j11_1 = new HardstyleFrame();
  this.z10_1.re(now);
  this.a11_1.re(now);
  this.b11_1.re(now);
  this.c11_1.re(now);
  this.d11_1.sk();
  this.e11_1.sk();
  this.x11_1 = 0.0;
  this.f11_1.jb();
  this.g11_1.jb();
  this.dip = 0.0;
  this.dropHit = 0.0;
  this.f12_1 = 0.0;
  this.y11_1 = SongPart_INTRO_getInstance();
  this.dropLook = 0;
  this.z11_1 = new Long(0, 0);
  this.a12_1 = false;
};
protoOf(WebPartyEngine).songMapKeys = function (title, artist, durationMs) {
  // Inline function 'kotlin.collections.toTypedArray' call
  var this_0 = SongKey_getInstance().ys(title, artist, fromInt(durationMs));
  return copyToArray(this_0);
};
protoOf(WebPartyEngine).setSongMap = function (encoded) {
  var tmp;
  if (encoded == null) {
    tmp = null;
  } else {
    // Inline function 'kotlin.let' call
    tmp = Companion_getInstance_13().ov(encoded);
  }
  this.a11_1.sj(tmp);
};
protoOf(WebPartyEngine).resetMapOffset = function () {
  this.a11_1.tj();
  this.d11_1.sk();
};
protoOf(WebPartyEngine).v18 = function () {
  return this.a11_1.fh_1;
};
protoOf(WebPartyEngine).w18 = function () {
  var tmp0_safe_receiver = this.a11_1.qj();
  var tmp1_safe_receiver = tmp0_safe_receiver == null ? null : tmp0_safe_receiver.dj_1;
  var tmp2_elvis_lhs = tmp1_safe_receiver == null ? null : toNumber(tmp1_safe_receiver);
  return tmp2_elvis_lhs == null ? -1.0 : tmp2_elvis_lhs;
};
protoOf(WebPartyEngine).recordMap = function (record, durationMs) {
  var tmp;
  if (record == null) {
    tmp = null;
  } else {
    // Inline function 'kotlin.let' call
    var tmp0_safe_receiver = rec(this, record).az(fromInt(durationMs));
    tmp = tmp0_safe_receiver == null ? null : tmp0_safe_receiver.zv();
  }
  return tmp;
};
protoOf(WebPartyEngine).recordIsMine = function (record) {
  return rec(this, record).yy();
};
protoOf(WebPartyEngine).recordIsApproved = function (record) {
  var tmp0_safe_receiver = rec(this, record).ry_1;
  return (tmp0_safe_receiver == null ? null : tmp0_safe_receiver.jj_1) === true;
};
protoOf(WebPartyEngine).recordHasDraft = function (record) {
  return !(rec(this, record).xy() == null);
};
protoOf(WebPartyEngine).recordFromMap = function (map, at) {
  var tmp0_safe_receiver = Companion_getInstance_13().ov(map);
  var tmp;
  if (tmp0_safe_receiver == null) {
    tmp = null;
  } else {
    // Inline function 'kotlin.let' call
    tmp = Companion_getInstance_16().qy(tmp0_safe_receiver, coerceAtLeast_0(numberToLong(at), new Long(1, 0))).zv();
  }
  return tmp;
};
protoOf(WebPartyEngine).recordWithDraft = function (record, base, durationMs, nowMs) {
  if (!(this.genre === 'HARDSTYLE') && !(this.genre === 'EDM'))
    return null;
  var tmp0_elvis_lhs = SongMapper_getInstance().wx(this.d11_1, fromInt(durationMs), this.a11_1.rj());
  var tmp;
  if (tmp0_elvis_lhs == null) {
    return null;
  } else {
    tmp = tmp0_elvis_lhs;
  }
  var fresh = tmp;
  return rec(this, record).ez(SongMapper_getInstance().yx(rec(this, base).xy(), fresh), numberToLong(nowMs)).zv();
};
protoOf(WebPartyEngine).recordWithMarks = function (record, ids, at, parts, madeAt, untilMs) {
  var tmp = rec(this, record);
  // Inline function 'kotlin.collections.mapNotNull' call
  var tmp0 = get_indices_1(at);
  // Inline function 'kotlin.collections.mapNotNullTo' call
  var destination = ArrayList_init_$Create$();
  // Inline function 'kotlin.collections.forEach' call
  var inductionVariable = tmp0.a9_1;
  var last = tmp0.b9_1;
  if (inductionVariable <= last)
    do {
      var element = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var tmp0_0 = element;
      var tmp$ret$4;
      $l$block_0: {
        var tmp0_1 = get_entries_0();
        var tmp$ret$5;
        $l$block: {
          // Inline function 'kotlin.collections.firstOrNull' call
          var _iterator__ex2g4s = tmp0_1.j();
          while (_iterator__ex2g4s.k()) {
            var element_0 = _iterator__ex2g4s.l();
            if (element_0.f1_1 === parts[tmp0_0]) {
              tmp$ret$5 = element_0;
              break $l$block;
            }
          }
          tmp$ret$5 = null;
        }
        var tmp0_elvis_lhs = tmp$ret$5;
        var tmp_0;
        if (tmp0_elvis_lhs == null) {
          tmp$ret$4 = null;
          break $l$block_0;
        } else {
          tmp_0 = tmp0_elvis_lhs;
        }
        var part = tmp_0;
        var end = (tmp0_0 + 1 | 0) < at.length ? at[tmp0_0 + 1 | 0] : untilMs;
        tmp$ret$4 = new SongNote(ids[tmp0_0], numberToLong(at[tmp0_0]), part, true, numberToLong(madeAt[tmp0_0]), numberToLong(end));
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
  return tmp.bz(destination).zv();
};
protoOf(WebPartyEngine).recordApproved = function (record, at, parts, untilMs, durationMs, complete, nowMs) {
  var map = new SongMap(fromInt(durationMs), complete, pieces(this, at, parts, untilMs));
  return map.kj_1.o() ? null : rec(this, record).dz(map, numberToLong(nowMs)).zv();
};
protoOf(WebPartyEngine).recordDenied = function (record, nowMs) {
  return rec(this, record).fz(numberToLong(nowMs)).zv();
};
protoOf(WebPartyEngine).mergeRecords = function (a, b, nowMs) {
  return SongRecords_instance.pz(a, b, numberToLong(nowMs));
};
protoOf(WebPartyEngine).syncRecords = function (local, fetched, nowMs) {
  // Inline function 'kotlin.let' call
  var it = SongRecords_instance.sz(local, fetched, numberToLong(nowMs));
  var tmp = it.kz_1 ? '1' : '0';
  // Inline function 'kotlin.text.orEmpty' call
  var tmp0_elvis_lhs = it.lz_1;
  var tmp$ret$2 = tmp0_elvis_lhs == null ? '' : tmp0_elvis_lhs;
  // Inline function 'kotlin.arrayOf' call
  // Inline function 'kotlin.js.unsafeCast' call
  // Inline function 'kotlin.js.asDynamic' call
  return [it.jz_1, tmp, tmp$ret$2];
};
protoOf(WebPartyEngine).approvedCount = function (records) {
  return SongRecords_instance.tz(SongRecords_instance.nz(records));
};
protoOf(WebPartyEngine).songMapTimes = function (encoded) {
  var tmp0_safe_receiver = Companion_getInstance_13().ov(encoded);
  var tmp1_safe_receiver = tmp0_safe_receiver == null ? null : tmp0_safe_receiver.kj_1;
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
      var list = listOf_0([toNumber(element.xu_1), toNumber(element.yu_1)]);
      addAll(destination, list);
    }
    tmp = destination;
  }
  var tmp2_safe_receiver = tmp;
  var tmp3_elvis_lhs = tmp2_safe_receiver == null ? null : toDoubleArray(tmp2_safe_receiver);
  return tmp3_elvis_lhs == null ? new Float64Array(0) : tmp3_elvis_lhs;
};
protoOf(WebPartyEngine).songMapNames = function (encoded) {
  var tmp0_safe_receiver = Companion_getInstance_13().ov(encoded);
  var tmp1_safe_receiver = tmp0_safe_receiver == null ? null : tmp0_safe_receiver.kj_1;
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
      var tmp$ret$2 = item.zu_1.f1_1 + (item.av_1 ? '!' : '');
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
  var tmp0_safe_receiver = Companion_getInstance_13().ov(encoded);
  var tmp;
  if (tmp0_safe_receiver == null) {
    tmp = null;
  } else {
    // Inline function 'kotlin.let' call
    tmp = (tmp0_safe_receiver.jj_1 && !tmp0_safe_receiver.xv());
  }
  return tmp === true;
};
protoOf(WebPartyEngine).songMapHasAuto = function (encoded) {
  var tmp0_safe_receiver = Companion_getInstance_13().ov(encoded);
  return (tmp0_safe_receiver == null ? null : tmp0_safe_receiver.xv()) === true;
};
protoOf(WebPartyEngine).setMetadata = function (appleGenre, appleExact, deezerGenres, nowMs) {
  this.z10_1.se(appleGenre, appleExact, toList_0(deezerGenres), null, numberToLong(nowMs));
  this.genre = this.z10_1.id_1.f1_1;
};
protoOf(WebPartyEngine).setStrength = function (value) {
  var tmp = this;
  tmp.u11_1 = value == null ? null : coerceIn_0(value, 0.0, 1.0);
};
protoOf(WebPartyEngine).tick = function (nowMs, dtS, playing, positionMs, durationMs, volume) {
  var now = numberToLong(nowMs);
  var dt = coerceIn_0(dtS, 0.0, 0.05);
  var fresh = compare(subtract(now, this.k11_1), new Long(300, 0)) < 0;
  this.hearing = fresh;
  var rawTarget = playing && fresh ? this.j11_1 : new HardstyleFrame();
  var pos = numberToLong(positionMs);
  var dur = durationMs > 0 ? numberToLong(durationMs) : new Long(-1, -1);
  var tmp0_elvis_lhs = maxOrNull_0(rawTarget.vb_1);
  var activity = maxOf(rawTarget.pb_1, new Float32Array([rawTarget.qb_1, rawTarget.rb_1, rawTarget.wb_1, tmp0_elvis_lhs == null ? 0.0 : tmp0_elvis_lhs]));
  if (playing && activity > 0.025)
    this.visualTime = this.visualTime + dt * (0.35 + activity);
  this.audioIntensity = playing && activity > 0.025 ? coerceIn_0(activity, 0.0, 1.0) : 0.0;
  // Inline function 'kotlin.math.exp' call
  var x = -dt / (playing ? 0.025 : 0.12);
  var mix = 1.0 - Math.exp(x);
  var g = playing && fresh ? this.z10_1.te(rawTarget, now) : this.z10_1.id_1;
  this.genre = g.f1_1;
  this.genreAnnouncedAt = toNumber(this.z10_1.ld_1);
  var tmp = this;
  // Inline function 'kotlin.math.round' call
  var x_0 = this.z10_1.ne_1 * 100.0;
  tmp.rockness = round(x_0) / 100.0;
  this.vibeAuto = this.u11_1 == null;
  var vibeGoal = this.z10_1.qe() ? 1.0 : vibeTarget(g);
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
    this.f11_1.jb();
    this.g11_1.jb();
  }
  var clockOn = v >= 0.4;
  var clockPulse = playing && fresh ? this.f11_1.uc(rawTarget, now, 70.0) : null;
  var clockKick = clockOn ? clockPulse : null;
  var halfPulse = playing && fresh ? this.g11_1.ob(rawTarget, now, 70.0, true, 350.0) : null;
  var look = GenreRules_instance.n10(g, this.v11_1, rawTarget, halfPulse, clockPulse, now);
  var strengthMul = GenreRules_instance.w10(_get_strength__jhduay(this));
  var clocked = !(clockKick == null) ? rawTarget.hd(VOID, clockKick) : rawTarget;
  var visualInput = this.a11_1.vf_1.equals(SongPart_BUILDUP_getInstance()) ? clocked.hd(VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, clocked.ac_1 * 0.3) : clocked;
  var shapedFull = vibeShape(forEffects(visualInput), v, r);
  var phaseIntensity = playing && fresh ? this.a11_1.vj(rawTarget, now, pos, dur) : 1.0;
  if (playing && fresh) {
    this.b11_1.vj(rawTarget, now, pos, dur);
    this.c11_1.vj(rawTarget, now, pos, dur);
    if (compare(pos, new Long(0, 0)) >= 0) {
      this.d11_1.ax(rawTarget, this.b11_1, this.c11_1.vf_1, pos);
    }
  }
  this.partName = this.a11_1.vf_1.f1_1;
  this.partLabel = this.a11_1.xf_1;
  this.partLabelAt = toNumber(this.a11_1.yf_1);
  if (playing && fresh && hardW > 0.0)
    this.w11_1 = this.e11_1.te(rawTarget, now);
  var tmp_4 = this;
  var tmp_5;
  switch (g.g1_1) {
    case 0:
      tmp_5 = this.rockness >= 0.5 ? 'ROCK' : 'HARDSTYLE \xB7 ' + this.w11_1.yj_1;
      break;
    case 3:
      var tmp2_safe_receiver = this.v11_1;
      var tmp_6;
      if (tmp2_safe_receiver == null) {
        tmp_6 = null;
      } else {
        // Inline function 'kotlin.let' call
        tmp_6 = 'EDM \xB7 ' + tmp2_safe_receiver.q10_1;
      }

      var tmp3_elvis_lhs = tmp_6;
      tmp_5 = tmp3_elvis_lhs == null ? 'EDM' : tmp3_elvis_lhs;
      break;
    default:
      tmp_5 = g.ad_1;
      break;
  }
  tmp_4.genreLabel = tmp_5;
  var sw = structureWeight(v) * (1.0 - hardW * r);
  var heldOnPurpose = this.a11_1.vf_1.equals(SongPart_DROP_getInstance()) || this.a11_1.vf_1.equals(SongPart_BUILDUP_getInstance()) || this.a11_1.vf_1.equals(SongPart_BREAKDOWN_getInstance()) || this.a11_1.vf_1.equals(SongPart_ANTI_CLIMAX_getInstance());
  if (!playing || heldOnPurpose || rawTarget.sb_1 < 0.3)
    this.x11_1 = 0.0;
  else if (rawTarget.sb_1 > 0.55)
    this.x11_1 = this.x11_1 + dt;
  var missedDrop = coerceIn_0((this.x11_1 - 20.0) / 10.0, 0.0, 1.0);
  var remainingMs = compare(dur, new Long(0, 0)) > 0 ? subtract(dur, pos) : new Long(-1, -1);
  var outroFade = (compare(new Long(0, 0), remainingMs) <= 0 ? compare(remainingMs, new Long(20000, 0)) < 0 : false) ? 0.3 + (1.0 - 0.3) * (toNumber(remainingMs) / toNumber(new Long(20000, 0))) : 1.0;
  var tmp0 = 1.0 + (phaseIntensity - 1.0) * sw;
  // Inline function 'kotlin.math.max' call
  var b = 0.9 * missedDrop;
  var pi = Math.max(tmp0, b) * outroFade;
  var inDrop = sw > 0.0 && this.a11_1.vf_1.equals(SongPart_DROP_getInstance());
  var effectsOn = sw <= 0.5 || this.a11_1.oj() || missedDrop >= 1.0;
  var hsW = hardW * (1.0 - r);
  var sub = this.w11_1;
  this.phaseLevel = coerceAtMost_0(pi, 1.0);
  var live = !playing ? 0.0 : coerceIn_0(sw * coerceAtMost_0(pi, 1.0) + (1.0 - sw) * coerceIn_0(rawTarget.sb_1, 0.0, 1.0), 0.0, 1.0);
  var liveGoal = coerceIn_0(_get_strength__jhduay(this) * (0.35 + 0.65 * live), 0.0, 1.0);
  var tmp_7 = this;
  var tmp_8 = this.vibeLive;
  var tmp_9 = liveGoal - this.vibeLive;
  // Inline function 'kotlin.math.exp' call
  var x_3 = -dt / 0.35;
  // Inline function 'kotlin.math.round' call
  var x_4 = (tmp_8 + tmp_9 * (1.0 - Math.exp(x_3))) * 200.0;
  tmp_7.vibeLive = round(x_4) / 200.0;
  var screechShake = hsW * (this.a11_1.vf_1.equals(SongPart_DROP_getInstance()) && effectsOn ? sub.dk_1 * (this.a11_1.wf_1.equals(DropKind_LAST_getInstance()) ? 1.3 : 1.0) : this.a11_1.vf_1.equals(SongPart_DROP_getInstance()) ? 0.5 * sub.dk_1 : 0.0);
  var tmp_10;
  if (sw <= 0.0) {
    tmp_10 = shapedFull;
  } else if (inDrop) {
    var tmp0_0 = shapedFull.xb_1 * pi;
    // Inline function 'kotlin.math.max' call
    var b_0 = effectsOn ? 0.35 * sw * coerceAtMost_0(pi, 1.0) : 0.0;
    var tmp$ret$9 = Math.max(tmp0_0, b_0);
    tmp_10 = shapedFull.hd(VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, coerceAtMost_0(tmp$ret$9, 1.0), effectsOn ? shapedFull.yb_1 : 0.0);
  } else {
    var tmp4_heavy = coerceAtMost_0(shapedFull.xb_1 * pi, 1.0);
    var tmp5_kick = shapedFull.qb_1 * (0.6 + 0.4 * coerceAtMost_0(pi, 1.0));
    var tmp6_grit = missedDrop >= 1.0 ? shapedFull.yb_1 : shapedFull.yb_1 * (1.0 - sw);
    tmp_10 = shapedFull.hd(VOID, tmp5_kick, VOID, VOID, VOID, VOID, VOID, VOID, tmp4_heavy, tmp6_grit);
  }
  var shaped = tmp_10;
  var showW = structureWeight(v) * (1.0 - 0.7 * r * hardW);
  var hud = this.a11_1.zf_1;
  var part = this.a11_1.vf_1;
  var buildRise = part.equals(SongPart_BUILDUP_getInstance()) ? coerceIn_0(hud.gf_1, 0.0, 1.0) * showW : 0.0;
  var hadDip = this.dip > 0.3 || compare(this.z11_1, new Long(0, 0)) > 0 || this.a12_1;
  if (!part.equals(SongPart_BUILDUP_getInstance())) {
    this.z11_1 = new Long(0, 0);
    this.a12_1 = false;
  }
  var tmp_11;
  if (part.equals(SongPart_BUILDUP_getInstance()) && hud.df_1 && !this.a12_1) {
    var tmp0_1 = this.a11_1.pj() >= 1 && hud.bf_1 === 8 ? 1.0 : 0.0;
    // Inline function 'kotlin.comparisons.maxOf' call
    var b_1 = coerceIn_0((hud.gf_1 - 0.75) / (1.0 - 0.75), 0.0, 1.0);
    tmp_11 = showW * Math.max(tmp0_1, b_1);
  } else {
    tmp_11 = 0.0;
  }
  var dipWanted = tmp_11;
  if (dipWanted > 0.3 && equalsLong(this.z11_1, new Long(0, 0)))
    this.z11_1 = now;
  if (compare(this.z11_1, new Long(0, 0)) > 0 && compare(subtract(now, this.z11_1), new Long(2500, 0)) > 0)
    this.a12_1 = true;
  var dipGoal = this.a12_1 ? 0.0 : dipWanted;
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
  if (part.equals(SongPart_DROP_getInstance()) && !this.y11_1.equals(SongPart_DROP_getInstance()) && showW > 0.3 && this.e12_1.cs() > 0.0 && this.h11_1.wc(now))
    this.f12_1 = hadDip ? 1.0 : 0.5;
  else if (this.f12_1 > 0.0) {
    var tmp_16 = this;
    var tmp_17 = this.f12_1;
    // Inline function 'kotlin.math.exp' call
    var x_7 = -dt / 0.2;
    // Inline function 'kotlin.let' call
    var it = tmp_17 * Math.exp(x_7);
    tmp_16.f12_1 = it < 0.01 ? 0.0 : it;
  }
  this.dropHit = this.f12_1 * this.e12_1.cs();
  this.y11_1 = part;
  var inShowDrop = part.equals(SongPart_DROP_getInstance()) && showW > 0.0;
  this.dropLook = inShowDrop ? (hud.cf_1 + this.a11_1.pj() | 0) % 3 | 0 : 0;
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
  this.flashesPerSecond = this.h11_1.xc(now);
  var tune = 1.0;
  var p = vibeProfile(v, r);
  this.spike = p.bd_1 * (0.75 + 0.25 * pi) * tick$subMul(hsW, sub.bk_1) * lookSpike * tune * look.c10_1 * strengthMul;
  this.particles = p.cd_1 * (0.6 + 0.4 * pi) * tick$subMul(hsW, sub.ck_1) * (1.0 + 0.25 * buildRise) * lookParticles * tune * look.d10_1 * strengthMul;
  this.shakeAmount = p.dd_1 * pi * tick$subMul(hsW, sub.zj_1) * lookShake * tune * look.e10_1 * strengthMul;
  this.strobeAmount = p.ed_1 * (effectsOn && pi >= 0.9 ? 1.0 : 0.0) * tick$subMul(hsW, sub.ak_1) * look.f10_1 * (_get_strength__jhduay(this) < 0.25 ? 0.0 : 1.0);
  this.density = p.fd_1 * (1.0 + 0.2 * buildRise);
  this.dropOn = (playing && effectsOn && pi >= 0.9);
  this.particleDrift = this.dropOn ? 1.0 : 0.7;
  var tmp_20 = this;
  // Inline function 'kotlin.let' call
  var it_0 = p.gd_1;
  tmp_20.softness = it_0 <= 1.2 ? coerceAtMost_0(it_0, 1.15) : it_0;
  var popLift = g.equals(Genre_POP_getInstance()) || g.equals(Genre_REGGAE_getInstance()) || g.equals(Genre_REGGAETON_getInstance()) ? this.z10_1.rd_1 : 0.0;
  if (popLift > 0.0) {
    this.spike = this.spike * (1.0 + 0.35 * popLift);
    this.particles = this.particles * (1.0 + 0.4 * popLift);
  }
  var tmp_21;
  if (popLift > 0.0) {
    var tmp9_kick = coerceAtMost_0(shaped.qb_1 * (1.0 + 0.6 * popLift), 1.0);
    var tmp10_bass = coerceAtMost_0(shaped.pb_1 * (1.0 + 0.15 * popLift), 1.0);
    tmp_21 = shaped.hd(tmp10_bass, tmp9_kick);
  } else {
    tmp_21 = shaped;
  }
  var shapedPop = tmp_21;
  var tmp_22;
  if (buildRise > 0.0) {
    var tmp0_2 = shapedPop.qb_1;
    // Inline function 'kotlin.math.max' call
    var b_2 = rawTarget.ac_1 * 0.45 * buildRise;
    var tmp$ret$18 = Math.max(tmp0_2, b_2);
    tmp_22 = shapedPop.hd(VOID, tmp$ret$18);
  } else {
    tmp_22 = shapedPop;
  }
  var untuned = tmp_22;
  var tmp11_safe_receiver = look.b10_1;
  var tmp_23;
  if (tmp11_safe_receiver == null) {
    tmp_23 = null;
  } else {
    // Inline function 'kotlin.let' call
    tmp_23 = untuned.hd(VOID, coerceIn_0(tmp11_safe_receiver, 0.0, 1.0));
  }
  var tmp12_elvis_lhs = tmp_23;
  var target = tmp12_elvis_lhs == null ? untuned : tmp12_elvis_lhs;
  var liveSpectrum = playing && fresh;
  var inductionVariable = 0;
  if (inductionVariable < 48)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var goal = liveSpectrum ? target.vb_1.n(i) : 0.0;
      var current = this.m11_1[i];
      var tau = goal > current ? 0.022 : 0.13;
      var tmp_24 = goal - current;
      // Inline function 'kotlin.math.exp' call
      var x_8 = -dt / tau;
      var value = current + tmp_24 * (1.0 - Math.exp(x_8));
      if (value < 1.0E-4)
        value = 0.0;
      this.m11_1[i] = value;
    }
     while (inductionVariable < 48);
  this.l11_1 = new HardstyleFrame(tick$blend(mix, this.l11_1.pb_1, target.pb_1), clockOn ? target.qb_1 : tick$blend(mix, this.l11_1.qb_1, target.qb_1), tick$blend(mix, this.l11_1.rb_1, target.rb_1), tick$blend(mix, this.l11_1.sb_1, target.sb_1), clockOn ? target.tb_1 : tick$blend(mix, this.l11_1.tb_1, target.tb_1), tick$blend(mix, this.l11_1.ub_1, target.ub_1), toList(this.m11_1), tick$blend(mix, this.l11_1.wb_1, playing && fresh ? target.wb_1 : 0.0), tick$blend(mix, this.l11_1.xb_1, target.xb_1), tick$blend(mix, this.l11_1.yb_1, target.yb_1), target.zb_1, target.ac_1, target.bc_1, target.cc_1, target.dc_1, tick$blend(mix, this.l11_1.ec_1, target.ec_1), target.fc_1, target.gc_1, target.hc_1, target.ic_1, target.jc_1, VOID, VOID, VOID, VOID, VOID, VOID, tick$blend(mix, this.l11_1.qc_1, target.qc_1), target.rc_1);
  var f = this.l11_1;
  var ramp = loudRamp(volume);
  var punch = this.dropOn ? this.shakeAmount * f.qb_1 * volumeGain(volume) * f.xb_1 * (5.0 + loudness(volume) * 2.0) * (1.0 + ramp * 0.8) : 0.0;
  var tremble = this.dropOn ? screechShake * f.ec_1 * 3.5 * volumeGain(volume) * f.qb_1 : 0.0;
  if (f.qb_1 < 0.3)
    this.t11_1 = 1.0;
  if (f.qb_1 > 0.55 && this.t11_1 === 1.0) {
    this.t11_1 = 0.0;
    this.n11_1 = this.i11_1.s8() * 2 * 3.141592653589793;
  }
  var push = (punch + tremble) * this.e12_1.as();
  var big = push > 0.2;
  var tmp_25 = this;
  var tmp_26;
  if (big) {
    // Inline function 'kotlin.math.cos' call
    var x_9 = this.n11_1;
    tmp_26 = Math.cos(x_9) * push;
  } else {
    tmp_26 = 0.0;
  }
  tmp_25.shakeX = tmp_26;
  var tmp_27 = this;
  var tmp_28;
  if (big) {
    // Inline function 'kotlin.math.sin' call
    var x_10 = this.n11_1;
    tmp_28 = Math.sin(x_10) * push;
  } else {
    tmp_28 = 0.0;
  }
  tmp_27.shakeY = tmp_28;
  this.shakeRotation = big ? f.xb_1 * f.qb_1 * 0.4 * this.e12_1.as() * (this.n11_1 > 3.141592653589793 ? -1.0 : 1.0) : 0.0;
  var split = f.xb_1 * f.qb_1 * this.shakeAmount;
  this.aberration = effectsOn && split > 0.25 ? coerceAtMost_0((split - 0.25) / 0.75, 1.0) * 5.0 : 0.0;
  this.bounceY = -look.i10_1 * 10.0 * strengthMul;
  this.warmth = look.j10_1;
  var lowBands = 0.0;
  var inductionVariable_0 = 0;
  if (inductionVariable_0 < 24)
    do {
      var i_0 = inductionVariable_0;
      inductionVariable_0 = inductionVariable_0 + 1 | 0;
      lowBands = lowBands + this.m11_1[i_0];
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
    switch (this.a11_1.vf_1.g1_1) {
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
    tmp_33 = coerceIn_0(-0.4 + this.l11_1.sb_1 * 1.2, -0.6, 0.8);
  }
  var gradeTarget = tmp_33;
  var tmp_35 = this;
  var tmp_36 = this.grade;
  var tmp_37 = (playing ? gradeTarget : 0.0) - this.grade;
  // Inline function 'kotlin.math.exp' call
  var x_12 = -dt / 1.5;
  tmp_35.grade = tmp_36 + tmp_37 * (1.0 - Math.exp(x_12));
  var tmp_38 = 0.3 + 0.7 * this.phaseLevel;
  var tmp0_3 = f.qb_1;
  var tmp2 = f.pb_1 * 0.55;
  // Inline function 'kotlin.comparisons.maxOf' call
  var c = f.wb_1 * 0.2;
  var tmp_39 = Math.max(tmp0_3, tmp2, c) + f.xb_1 * f.qb_1 * 0.4;
  var tmp14_elvis_lhs = maxOrNull(this.m11_1);
  var hitGoal = coerceAtMost_0(tmp_38 * (tmp_39 + (tmp14_elvis_lhs == null ? 0.0 : tmp14_elvis_lhs) * 0.25 * volumeGain(volume)), 1.6);
  var tmp_40 = this;
  // Inline function 'kotlin.let' call
  var it_1 = tick$eased(dt, this.partyHit, hitGoal, 0.07, 0.3);
  tmp_40.partyHit = it_1 < 0.001 ? 0.0 : it_1;
  var heavyRaw = f.xb_1 * f.qb_1 * (0.6 + 0.4 * loudness(volume));
  var showOn = structureWeight(v);
  this.subGlow = tick$eased(dt, this.subGlow, 0.12 * f.cc_1 * f.pb_1 * showOn, 0.07, 0.3);
  this.g12_1 = tick$eased(dt, this.g12_1, coerceIn_0(f.ac_1, 0.0, 1.0) * showOn, 0.04, 0.25);
  var tmp_41 = this;
  // Inline function 'kotlin.let' call
  var it_2 = 0.3 * this.g12_1;
  tmp_41.edgeGlow = it_2 < 0.004 ? 0.0 : it_2;
  this.screechTint = coerceAtMost_0(f.ec_1 * 0.7 * showOn, 0.7);
  var tmp0_4 = f.qb_1 * f.xb_1;
  // Inline function 'kotlin.math.max' call
  var b_3 = f.bc_1 * hardWeight(v);
  var strobeSource = Math.max(tmp0_4, b_3);
  var strobeFrom = 0.85 - 0.15 * hardWeight(v);
  var strobeRaw = this.strobeAmount * strobeSource * coerceIn_0((volume - strobeFrom) / 0.15, 0.0, 1.0);
  if (this.e12_1.bs() > 0.0 && strobeRaw > 0.3 && compare(subtract(now, this.b12_1), new Long(400, 0)) >= 0 && this.h11_1.wc(now)) {
    this.b12_1 = now;
    this.d12_1 = this.d12_1 + 1 | 0;
  }
  this.strobe = compare(subtract(now, this.b12_1), new Long(120, 0)) < 0 ? strobeRaw * this.e12_1.bs() : 0.0;
  this.strobeColor = this.d12_1;
  if (this.e12_1.cs() > 0.0 && heavyRaw > 0.3 && compare(subtract(now, this.c12_1), new Long(400, 0)) >= 0 && compare(subtract(now, this.b12_1), new Long(120, 0)) >= 0 && this.h11_1.wc(now))
    this.c12_1 = now;
  this.heavyFlash = heavyRaw > 0.02 && compare(subtract(now, this.c12_1), new Long(120, 0)) < 0 ? heavyRaw * this.e12_1.cs() : 0.0;
  this.s11_1 = easeCoverKick(this.s11_1, f.qb_1, dtS);
  this.coverScale = coverPulseScale(this.breath, this.s11_1, f.xb_1, volume, this.phaseLevel);
  this.o11_1.np_1 = this.e12_1.ds();
  this.o11_1.op_1 = this.e12_1.es();
  this.o11_1.er(dtS, playing, this.p11_1, this.y10_1.yl(this.p11_1), this.q11_1, this.r11_1, this.coverScale, this.phaseLevel, this.spike, volume, f.xb_1, f.qb_1, clockKick);
};
function WebVocalStartAligner() {
  this.x18_1 = new VocalStartAligner();
}
protoOf(WebVocalStartAligner).reset = function () {
  return this.x18_1.jb();
};
protoOf(WebVocalStartAligner).observe = function (positionMs, firstLineMs, vocal, vocalHit, screech) {
  return this.x18_1.a10(numberToLong(positionMs), numberToLong(firstLineMs), vocal, vocalHit, screech);
};
//region block: post-declaration
protoOf(InternalHashMap).r3 = containsAllEntries;
defineProp(protoOf(WebPartyEngine), 'hop', protoOf(WebPartyEngine).i12);
defineProp(protoOf(WebPartyEngine), 'particleBase', protoOf(WebPartyEngine).v13);
defineProp(protoOf(WebPartyEngine), 'particleMax', protoOf(WebPartyEngine).w13);
defineProp(protoOf(WebPartyEngine), 'rippleGapMs', protoOf(WebPartyEngine).zr);
defineProp(protoOf(WebPartyEngine), 'partyFxKeys', protoOf(WebPartyEngine).x13);
defineProp(protoOf(WebPartyEngine), 'backlightHitTravel', protoOf(WebPartyEngine).a14);
defineProp(protoOf(WebPartyEngine), 'backlightCycleS', protoOf(WebPartyEngine).b14);
defineProp(protoOf(WebPartyEngine), 'haloWidth', protoOf(WebPartyEngine).c14);
defineProp(protoOf(WebPartyEngine), 'haloHeight', protoOf(WebPartyEngine).d14);
defineProp(protoOf(WebPartyEngine), 'haloRest', protoOf(WebPartyEngine).e14);
defineProp(protoOf(WebPartyEngine), 'haloGain', protoOf(WebPartyEngine).f14);
defineProp(protoOf(WebPartyEngine), 'haloSwell', protoOf(WebPartyEngine).g14);
defineProp(protoOf(WebPartyEngine), 'haloOffset', protoOf(WebPartyEngine).h14);
defineProp(protoOf(WebPartyEngine), 'haloRoundS', protoOf(WebPartyEngine).i14);
defineProp(protoOf(WebPartyEngine), 'dustDriftS', protoOf(WebPartyEngine).j14);
defineProp(protoOf(WebPartyEngine), 'dustReach', protoOf(WebPartyEngine).k14);
defineProp(protoOf(WebPartyEngine), 'dustSmallDp', protoOf(WebPartyEngine).l14);
defineProp(protoOf(WebPartyEngine), 'dustBigDp', protoOf(WebPartyEngine).m14);
defineProp(protoOf(WebPartyEngine), 'dustBigEvery', protoOf(WebPartyEngine).n14);
defineProp(protoOf(WebPartyEngine), 'dustWhiteEvery', protoOf(WebPartyEngine).o14);
defineProp(protoOf(WebPartyEngine), 'dustBigAlpha', protoOf(WebPartyEngine).p14);
defineProp(protoOf(WebPartyEngine), 'dustRest', protoOf(WebPartyEngine).q14);
defineProp(protoOf(WebPartyEngine), 'dustCalmShare', protoOf(WebPartyEngine).r14);
defineProp(protoOf(WebPartyEngine), 'dustAttackS', protoOf(WebPartyEngine).s14);
defineProp(protoOf(WebPartyEngine), 'dustReleaseS', protoOf(WebPartyEngine).t14);
defineProp(protoOf(WebPartyEngine), 'dustSway', protoOf(WebPartyEngine).u14);
defineProp(protoOf(WebPartyEngine), 'waveLifeMs', protoOf(WebPartyEngine).v14);
defineProp(protoOf(WebPartyEngine), 'waveReach', protoOf(WebPartyEngine).w14);
defineProp(protoOf(WebPartyEngine), 'waveWidthFrom', protoOf(WebPartyEngine).xr);
defineProp(protoOf(WebPartyEngine), 'waveWidthTo', protoOf(WebPartyEngine).yr);
defineProp(protoOf(WebPartyEngine), 'waveAlpha', protoOf(WebPartyEngine).wr);
defineProp(protoOf(WebPartyEngine), 'haloSquash', protoOf(WebPartyEngine).x14);
defineProp(protoOf(WebPartyEngine), 'haloGainCalm', protoOf(WebPartyEngine).y14);
defineProp(protoOf(WebPartyEngine), 'videoLightDim', protoOf(WebPartyEngine).z14);
defineProp(protoOf(WebPartyEngine), 'dustPaceEaseS', protoOf(WebPartyEngine).a15);
defineProp(protoOf(WebPartyEngine), 'dustStart', protoOf(WebPartyEngine).b15);
defineProp(protoOf(WebPartyEngine), 'dustPathCurve', protoOf(WebPartyEngine).c15);
defineProp(protoOf(WebPartyEngine), 'dustFadeIn', protoOf(WebPartyEngine).d15);
defineProp(protoOf(WebPartyEngine), 'dustFadeOutCurve', protoOf(WebPartyEngine).e15);
defineProp(protoOf(WebPartyEngine), 'dustShimmer', protoOf(WebPartyEngine).f15);
defineProp(protoOf(WebPartyEngine), 'dustWhiteMix', protoOf(WebPartyEngine).g15);
defineProp(protoOf(WebPartyEngine), 'dustTintMix', protoOf(WebPartyEngine).h15);
defineProp(protoOf(WebPartyEngine), 'dustTwinkleShare', protoOf(WebPartyEngine).i15);
defineProp(protoOf(WebPartyEngine), 'dustTwinkleMin', protoOf(WebPartyEngine).j15);
defineProp(protoOf(WebPartyEngine), 'dustTwinkleDecayS', protoOf(WebPartyEngine).k15);
defineProp(protoOf(WebPartyEngine), 'dustBandGain', protoOf(WebPartyEngine).l15);
defineProp(protoOf(WebPartyEngine), 'dustTwinkleGain', protoOf(WebPartyEngine).m15);
defineProp(protoOf(WebPartyEngine), 'waveCount', protoOf(WebPartyEngine).n15);
defineProp(protoOf(WebPartyEngine), 'waveBassFrom', protoOf(WebPartyEngine).o15);
defineProp(protoOf(WebPartyEngine), 'waveGritFrom', protoOf(WebPartyEngine).p15);
defineProp(protoOf(WebPartyEngine), 'waveRearmBass', protoOf(WebPartyEngine).q15);
defineProp(protoOf(WebPartyEngine), 'waveStart', protoOf(WebPartyEngine).r15);
defineProp(protoOf(WebPartyEngine), 'waveSlowdown', protoOf(WebPartyEngine).s15);
defineProp(protoOf(WebPartyEngine), 'waveFadeIn', protoOf(WebPartyEngine).t15);
defineProp(protoOf(WebPartyEngine), 'waveFadeOutCurve', protoOf(WebPartyEngine).u15);
defineProp(protoOf(WebPartyEngine), 'waveStrokes', protoOf(WebPartyEngine).v15);
defineProp(protoOf(WebPartyEngine), 'waveWhiteMix', protoOf(WebPartyEngine).w15);
defineProp(protoOf(WebPartyEngine), 'edgeGlowBlurDp', protoOf(WebPartyEngine).x15);
defineProp(protoOf(WebPartyEngine), 'edgeGlowSpreadDp', protoOf(WebPartyEngine).y15);
defineProp(protoOf(WebPartyEngine), 'edgeGlowAlpha', protoOf(WebPartyEngine).z15);
defineProp(protoOf(WebPartyEngine), 'auraColorRounds', protoOf(WebPartyEngine).a16);
defineProp(protoOf(WebPartyEngine), 'coreReachDp', protoOf(WebPartyEngine).b16);
defineProp(protoOf(WebPartyEngine), 'coreColor', protoOf(WebPartyEngine).c16);
defineProp(protoOf(WebPartyEngine), 'coreRest', protoOf(WebPartyEngine).d16);
defineProp(protoOf(WebPartyEngine), 'coreGain', protoOf(WebPartyEngine).e16);
defineProp(protoOf(WebPartyEngine), 'coreStrokes', protoOf(WebPartyEngine).f16);
defineProp(protoOf(WebPartyEngine), 'coreDensity', protoOf(WebPartyEngine).g16);
defineProp(protoOf(WebPartyEngine), 'bloomBlurDp', protoOf(WebPartyEngine).h16);
defineProp(protoOf(WebPartyEngine), 'bloomRoomDp', protoOf(WebPartyEngine).i16);
defineProp(protoOf(WebPartyEngine), 'bloomRoomBlurs', protoOf(WebPartyEngine).j16);
defineProp(protoOf(WebPartyEngine), 'bloomBackColor', protoOf(WebPartyEngine).k16);
defineProp(protoOf(WebPartyEngine), 'bloomBackAlpha', protoOf(WebPartyEngine).l16);
defineProp(protoOf(WebPartyEngine), 'bloomBackOpen', protoOf(WebPartyEngine).m16);
defineProp(protoOf(WebPartyEngine), 'bloomMainColor', protoOf(WebPartyEngine).n16);
defineProp(protoOf(WebPartyEngine), 'bloomMainAlpha', protoOf(WebPartyEngine).o16);
defineProp(protoOf(WebPartyEngine), 'bloomMainOpen', protoOf(WebPartyEngine).p16);
defineProp(protoOf(WebPartyEngine), 'bloomRimAlpha', protoOf(WebPartyEngine).q16);
defineProp(protoOf(WebPartyEngine), 'bloomRimDp', protoOf(WebPartyEngine).r16);
defineProp(protoOf(WebPartyEngine), 'orbExtent', protoOf(WebPartyEngine).s16);
defineProp(protoOf(WebPartyEngine), 'listenerPart', protoOf(WebPartyEngine).u16);
defineProp(protoOf(WebPartyEngine), 'listenerLevel', protoOf(WebPartyEngine).v16);
defineProp(protoOf(WebPartyEngine), 'pBuild', protoOf(WebPartyEngine).w16);
defineProp(protoOf(WebPartyEngine), 'pDrop', protoOf(WebPartyEngine).x16);
defineProp(protoOf(WebPartyEngine), 'pBuildModel', protoOf(WebPartyEngine).y16);
defineProp(protoOf(WebPartyEngine), 'pBuildModelRaw', protoOf(WebPartyEngine).z16);
defineProp(protoOf(WebPartyEngine), 'listenerDrops', protoOf(WebPartyEngine).a17);
defineProp(protoOf(WebPartyEngine), 'listenerSlots', protoOf(WebPartyEngine).b17);
defineProp(protoOf(WebPartyEngine), 'slotLengthMs', protoOf(WebPartyEngine).vu);
defineProp(protoOf(WebPartyEngine), 'jumpNeeded', protoOf(WebPartyEngine).c17);
defineProp(protoOf(WebPartyEngine), 'listenerFeatures', protoOf(WebPartyEngine).d17);
defineProp(protoOf(WebPartyEngine), 'listenerLevels', protoOf(WebPartyEngine).e17);
defineProp(protoOf(WebPartyEngine), 'featureNames', protoOf(WebPartyEngine).f17);
defineProp(protoOf(WebPartyEngine), 'modelInput', protoOf(WebPartyEngine).g17);
defineProp(protoOf(WebPartyEngine), 'modelContrib', protoOf(WebPartyEngine).h17);
defineProp(protoOf(WebPartyEngine), 'modelBias', protoOf(WebPartyEngine).i17);
defineProp(protoOf(WebPartyEngine), 'modelCoef', protoOf(WebPartyEngine).j17);
defineProp(protoOf(WebPartyEngine), 'modelMean', protoOf(WebPartyEngine).k17);
defineProp(protoOf(WebPartyEngine), 'modelScale', protoOf(WebPartyEngine).l17);
defineProp(protoOf(WebPartyEngine), 'modelFeatureNames', protoOf(WebPartyEngine).m17);
defineProp(protoOf(WebPartyEngine), 'hudBuild', protoOf(WebPartyEngine).n17);
defineProp(protoOf(WebPartyEngine), 'hudBar', protoOf(WebPartyEngine).o17);
defineProp(protoOf(WebPartyEngine), 'hudReady', protoOf(WebPartyEngine).p17);
defineProp(protoOf(WebPartyEngine), 'bass', protoOf(WebPartyEngine).q17);
defineProp(protoOf(WebPartyEngine), 'kick', protoOf(WebPartyEngine).r17);
defineProp(protoOf(WebPartyEngine), 'highs', protoOf(WebPartyEngine).s17);
defineProp(protoOf(WebPartyEngine), 'energy', protoOf(WebPartyEngine).t17);
defineProp(protoOf(WebPartyEngine), 'burst', protoOf(WebPartyEngine).u17);
defineProp(protoOf(WebPartyEngine), 'build', protoOf(WebPartyEngine).v17);
defineProp(protoOf(WebPartyEngine), 'highMotion', protoOf(WebPartyEngine).w17);
defineProp(protoOf(WebPartyEngine), 'heavy', protoOf(WebPartyEngine).x17);
defineProp(protoOf(WebPartyEngine), 'grit', protoOf(WebPartyEngine).y17);
defineProp(protoOf(WebPartyEngine), 'snare', protoOf(WebPartyEngine).z17);
defineProp(protoOf(WebPartyEngine), 'crash', protoOf(WebPartyEngine).a18);
defineProp(protoOf(WebPartyEngine), 'sub', protoOf(WebPartyEngine).b18);
defineProp(protoOf(WebPartyEngine), 'screech', protoOf(WebPartyEngine).c18);
defineProp(protoOf(WebPartyEngine), 'vocal', protoOf(WebPartyEngine).d18);
defineProp(protoOf(WebPartyEngine), 'vocalHit', protoOf(WebPartyEngine).e18);
defineProp(protoOf(WebPartyEngine), 'bpm', protoOf(WebPartyEngine).f18);
defineProp(protoOf(WebPartyEngine), 'spectrum', protoOf(WebPartyEngine).g18);
defineProp(protoOf(WebPartyEngine), 'hakkenOn', protoOf(WebPartyEngine).i18);
defineProp(protoOf(WebPartyEngine), 'hakkenFrame', protoOf(WebPartyEngine).ro);
defineProp(protoOf(WebPartyEngine), 'kokoFrame', protoOf(WebPartyEngine).j18);
defineProp(protoOf(WebPartyEngine), 'kokoFrameCount', protoOf(WebPartyEngine).k18);
defineProp(protoOf(WebPartyEngine), 'kokoSway', protoOf(WebPartyEngine).l18);
defineProp(protoOf(WebPartyEngine), 'kokoAct', protoOf(WebPartyEngine).m18);
defineProp(protoOf(WebPartyEngine), 'hakkenFrameCount', protoOf(WebPartyEngine).n18);
defineProp(protoOf(WebPartyEngine), 'kokoVisible', protoOf(WebPartyEngine).o18);
defineProp(protoOf(WebPartyEngine), 'kokoSide', protoOf(WebPartyEngine).p18);
defineProp(protoOf(WebPartyEngine), 'kokoInShow', protoOf(WebPartyEngine).q18);
defineProp(protoOf(WebPartyEngine), 'orbLayers', protoOf(WebPartyEngine).r18);
defineProp(protoOf(WebPartyEngine), 'orbOpen', protoOf(WebPartyEngine).s18);
defineProp(protoOf(WebPartyEngine), 'orbGlow', protoOf(WebPartyEngine).t18);
defineProp(protoOf(WebPartyEngine), 'orbDrift', protoOf(WebPartyEngine).u18);
defineProp(protoOf(WebPartyEngine), 'byMap', protoOf(WebPartyEngine).v18);
defineProp(protoOf(WebPartyEngine), 'msToDrop', protoOf(WebPartyEngine).w18);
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
Companion_instance_17 = new Companion_17();
SongRecords_instance = new SongRecords();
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
