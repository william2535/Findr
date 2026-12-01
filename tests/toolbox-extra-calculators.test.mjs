import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateExtraTool, EXTRA_TOOLBOX_DEFINITIONS, UNIT_CATEGORIES} from '../public/app/toolbox-extra-calculators.mjs';

const subnet = (address, prefix) => calculateExtraTool('ipv4-subnet', {address, prefix});
const convert = (category, value, fromUnit, toUnit) => calculateExtraTool('unit-converter', {category, value, fromUnit, toUnit});
const calculated = result => {
  assert.equal(result.status, 'calculated', JSON.stringify(result.errors));
  assert.deepEqual(result.errors, {});
  return result;
};
const near = (actual, expected, tolerance = 1e-12) => {
  assert.ok(Math.abs(actual - expected) <= Math.max(Math.abs(expected), 1e-20) * tolerance, `${actual} != ${expected}`);
};
const invalid = (result, field) => {
  assert.equal(result.status, 'invalid');
  assert.ok(result.errors[field], JSON.stringify(result.errors));
  assert.deepEqual(result.values, {});
  assert.deepEqual(result.results, []);
  assert.doesNotMatch(result.summary, /Infinity|NaN/);
};

test('a camera LAN /24 yields the exact network, mask, broadcast and host range', () => {
  const r = calculated(subnet('192.168.1.50', '24'));
  assert.deepEqual(r.values, {
    address: '192.168.1.50', prefixLength: 24, cidr: '192.168.1.0/24',
    networkAddress: '192.168.1.0', subnetMask: '255.255.255.0', wildcardMask: '0.0.0.255',
    firstAddress: '192.168.1.0', lastAddress: '192.168.1.255', totalAddresses: 256,
    firstHost: '192.168.1.1', lastHost: '192.168.1.254', usableHosts: 254,
    broadcastAddress: '192.168.1.255', addressRole: 'Host position in this prefix'
  });
  assert.match(r.assumptions.join(' '), /before special-purpose address restrictions/);
  assert.match(r.assumptions.join(' '), /No gateway/);
});

test('slash prefixes and dotted masks agree; whitespace is trimmed without ambiguous address parsing', () => {
  const expected = calculated(subnet('172.16.5.200', 23)).values;
  for (const mask of ['/23', '255.255.254.0', '  /23  ']) assert.deepEqual(calculated(subnet('  172.16.5.200  ', mask)).values, expected);
  assert.equal(expected.networkAddress, '172.16.4.0');
  assert.equal(expected.lastHost, '172.16.5.254');
  assert.equal(expected.usableHosts, 510);
  assert.equal(expected.subnetMask, '255.255.254.0');
});

test('CIDR calculations handle unsigned addresses and boundaries crossing octets', () => {
  const examples = [
    ['10.255.1.2', 8, '10.0.0.0', '10.255.255.255', 16777216],
    ['172.16.255.254', 16, '172.16.0.0', '172.16.255.255', 65536],
    ['192.168.17.129', 20, '192.168.16.0', '192.168.31.255', 4096],
    ['200.1.2.3', 1, '128.0.0.0', '255.255.255.255', 2147483648],
    ['255.255.255.254', 30, '255.255.255.252', '255.255.255.255', 4]
  ];
  for (const [address, prefix, first, last, count] of examples) {
    const v = calculated(subnet(address, prefix)).values;
    assert.equal(v.networkAddress, first); assert.equal(v.lastAddress, last); assert.equal(v.totalAddresses, count);
  }
});

test('network and directed-broadcast inputs are identified instead of advertised as host slots', () => {
  const network = calculated(subnet('192.168.10.0', 24));
  assert.equal(network.values.addressRole, 'Network address (not a host)');
  assert.match(network.warnings.join(' '), /rather than an ordinary host/);
  const broadcast = calculated(subnet('192.168.10.255', 24));
  assert.equal(broadcast.values.addressRole, 'Broadcast address (not a host)');
  assert.equal(broadcast.values.usableHosts, 254);
  const small = calculated(subnet('192.168.10.5', 30)).values;
  assert.equal(small.firstHost, '192.168.10.5'); assert.equal(small.lastHost, '192.168.10.6'); assert.equal(small.usableHosts, 2);
});

test('/31 provides two endpoints only with the explicit point-to-point qualification', () => {
  for (const address of ['192.168.10.10', '192.168.10.11']) {
    const r = calculated(subnet(address, 31));
    assert.equal(r.values.cidr, '192.168.10.10/31');
    assert.equal(r.values.subnetMask, '255.255.255.254');
    assert.equal(r.values.firstHost, '192.168.10.10'); assert.equal(r.values.lastHost, '192.168.10.11');
    assert.equal(r.values.usableHosts, 2); assert.equal(r.values.totalAddresses, 2);
    assert.equal(r.values.broadcastAddress, null);
    assert.match(r.warnings.join(' '), /only to a point-to-point link/);
    assert.ok(r.sourceRefs.some(ref => ref.url === 'https://www.rfc-editor.org/rfc/rfc3021.html'));
  }
});

test('/32 is one address with neither a fabricated neighbour nor a directed broadcast', () => {
  for (const address of ['0.0.0.0', '192.168.1.50', '255.255.255.255']) {
    const r = calculated(subnet(address, '255.255.255.255'));
    assert.equal(r.values.cidr, `${address}/32`);
    assert.equal(r.values.firstHost, address); assert.equal(r.values.lastHost, address);
    assert.equal(r.values.wildcardMask, '0.0.0.0'); assert.equal(r.values.usableHosts, 1);
    assert.equal(r.values.broadcastAddress, null); assert.equal(r.values.totalAddresses, 1);
    assert.match(r.warnings.join(' '), /host route/);
    assert.match(r.assumptions.join(' '), /special-purpose address restrictions/);
  }
});

test('/0 covers all 2^32 addresses without claiming an assignable LAN host range', () => {
  for (const prefix of [0, '/0', '0.0.0.0']) {
    const r = calculated(subnet('203.0.113.5', prefix));
    assert.equal(r.values.cidr, '0.0.0.0/0'); assert.equal(r.values.totalAddresses, 4294967296);
    assert.equal(r.values.subnetMask, '0.0.0.0'); assert.equal(r.values.wildcardMask, '255.255.255.255');
    assert.equal(r.values.firstAddress, '0.0.0.0'); assert.equal(r.values.lastAddress, '255.255.255.255');
    assert.equal(r.values.usableHosts, null); assert.equal(r.values.firstHost, null); assert.equal(r.values.lastHost, null);
    assert.equal(r.values.broadcastAddress, null); assert.match(r.warnings.join(' '), /default route/);
    assert.ok(!r.results.some(([label]) => label === 'Host slots before address restrictions'));
  }
});

test('all 33 generated contiguous masks parse back to the same CIDR block', () => {
  for (let prefix = 0; prefix <= 32; prefix++) {
    const r = calculated(subnet('203.0.113.17', prefix));
    assert.deepEqual(calculated(subnet('203.0.113.17', r.values.subnetMask)).values, r.values);
  }
});

test('IPv4 parser rejects malformed, abbreviated, ambiguous and non-string addresses', () => {
  for (const address of ['192.168.001.1', '010.0.0.1', '1.2.3', '127.1', '1.2.3.4.5', '256.1.1.1', '-1.2.3.4',
    '0xC0.168.1.1', '192.168.1.1/24', '192.168. 1.1', '192.168.1.1 trailing', '::1', 3232235777, true, [], {}, NaN, Infinity]) {
    invalid(subnet(address, 24), 'address');
  }
  for (const address of ['', '   ', undefined, null]) {
    const r = subnet(address, 24); assert.equal(r.status, 'needs_context'); assert.ok(r.errors.address);
  }
});

test('prefix parser rejects non-contiguous masks and unsupported numeric spellings', () => {
  for (const prefix of ['255.0.255.0', '255.255.255.1', '0.0.0.1', '255.255.254.255', '255.255.255.127',
    -1, 33, 24.5, '24.0', '+24', '00', '032', '2.4e1', '0x18', '/33', '255.255.255', true, {}, [], NaN, Infinity]) {
    invalid(subnet('192.168.1.2', prefix), 'prefix');
  }
  for (const prefix of ['', '  ', null, undefined]) assert.equal(subnet('192.168.1.2', prefix).status, 'needs_context');
});

test('length uses the international inch, foot, yard and mile factors', () => {
  const examples = [
    [1, 'in', 'mm', 25.4], [1, 'ft', 'm', 0.3048], [3, 'ft', 'yd', 1],
    [1, 'mi', 'km', 1.609344], [100, 'cm', 'm', 1], [1, 'm', 'ft', 3.280839895013123]
  ];
  for (const [value, from, to, expected] of examples) near(calculated(convert('length', value, from, to)).values.convertedValue, expected);
  assert.match(calculated(convert('length', 1, 'ft', 'm')).assumptions.join(' '), /not the legacy U.S. survey foot/);
});

test('area applies squared length factors, including cable cross-sections', () => {
  for (const [value, from, to, expected] of [
    [1, 'm2', 'mm2', 1e6], [2.5, 'mm2', 'm2', 0.0000025], [1, 'ft2', 'm2', 0.09290304],
    [1, 'in2', 'cm2', 6.4516], [1, 'yd2', 'ft2', 9], [1, 'ha', 'm2', 10000], [1, 'km2', 'ha', 100]
  ]) near(calculated(convert('area', value, from, to)).values.convertedValue, expected);
});

test('electrical unit conversions preserve small values and signed current', () => {
  const examples = [
    ['current', 250, 'mA', 'A', 0.25], ['current', -500, 'uA', 'mA', -0.5], ['current', 2, 'kA', 'A', 2000],
    ['power', 1.5, 'kW', 'W', 1500], ['power', 1, 'MW', 'mW', 1e9],
    ['resistance', 4.7, 'kohm', 'ohm', 4700], ['resistance', 2.2, 'Mohm', 'kohm', 2200], ['resistance', 1, 'mohm', 'ohm', 0.001]
  ];
  for (const [category, value, from, to, expected] of examples) near(calculated(convert(category, value, from, to)).values.convertedValue, expected);
});

test('data separates bits from bytes and decimal from binary prefixes in both directions', () => {
  const examples = [
    [1, 'B', 'bit', 8], [8, 'Mbit', 'MB', 1], [8, 'Mibit', 'MiB', 1],
    [1, 'kB', 'B', 1000], [1, 'KiB', 'B', 1024], [1, 'MB', 'B', 1000000],
    [1, 'MiB', 'B', 1048576], [1, 'GB', 'GiB', 0.9313225746154785],
    [1, 'GiB', 'GB', 1.073741824], [1, 'TB', 'GB', 1000], [1, 'TiB', 'GiB', 1024],
    [1.5, 'MB', 'Mbit', 12], [1, 'Tibit', 'bit', 1099511627776], [1, 'TiB', 'bit', 8796093022208]
  ];
  for (const [value, from, to, expected] of examples) near(calculated(convert('data', value, from, to)).values.convertedValue, expected);
  const r = calculated(convert('data', 1, 'GB', 'GiB'));
  assert.match(r.assumptions.join(' '), /data size, not a data-transfer rate/);
  assert.ok(r.sourceRefs.some(ref => ref.url === 'https://physics.nist.gov/cuu/Units/binary.html'));
});

test('converter never reinterprets a cross-category or incorrectly capitalised unit', () => {
  for (const [category, from, to, field] of [
    ['length', 'A', 'm', 'fromUnit'], ['power', 'W', 'm', 'toUnit'],
    ['current', 'ma', 'A', 'fromUnit'], ['data', 'mb', 'B', 'fromUnit'],
    ['data', 'MB', 'mb', 'toUnit'], ['resistance', 'MOHM', 'ohm', 'fromUnit']
  ]) invalid(convert(category, 1, from, to), field);
  invalid(convert('temperature', 1, 'm', 'ft'), 'category');
  invalid(convert('data', -1, 'MB', 'B'), 'value');
});

test('zero is valid while blank values remain missing rather than becoming zero', () => {
  for (const value of [0, '0', '-0', '0.0', '0e-999']) {
    const r = calculated(convert('length', value, 'm', 'ft'));
    assert.equal(r.values.convertedValue, 0); assert.ok(!Object.is(r.values.convertedValue, -0));
  }
  for (const value of ['', ' ', null, undefined]) {
    const r = convert('length', value, 'm', 'ft'); assert.equal(r.status, 'needs_context'); assert.ok(r.errors.value); assert.deepEqual(r.results, []);
  }
  assert.equal(calculateExtraTool('unit-converter').status, 'needs_context');
});

test('numeric parser supports decimals and exponents while rejecting coercion and trailing input', () => {
  for (const value of ['.5', '5e-1', '+0.5', '  0.5  ']) assert.equal(calculated(convert('current', value, 'A', 'mA')).values.convertedValue, 500);
  for (const value of [true, false, {}, [], [1], NaN, Infinity, -Infinity, 'Infinity', 'NaN', '1,000', '1_000',
    '0x10', '0b10', '10 m', '1;2', '1 2', '.', '--1', '1.2.3', '1e309', '1e-400', '9'.repeat(129)]) {
    invalid(convert('length', value, 'm', 'ft'), 'value');
  }
});

test('overflow and zero-producing underflow return errors, while representable large conversions succeed', () => {
  invalid(convert('length', '1e308', 'km', 'mm'), 'value');
  invalid(convert('data', '1e308', 'TiB', 'bit'), 'value');
  invalid(convert('area', '5e-324', 'mm2', 'm2'), 'value');
  const identity = calculated(convert('power', '1e308', 'MW', 'MW'));
  assert.equal(identity.values.convertedValue, 1e308);
  const largeData = calculated(convert('data', '1e308', 'TiB', 'TB'));
  near(largeData.values.convertedValue, 1.099511627776e308);
  near(calculated(convert('current', '1e308', 'mA', 'A')).values.convertedValue, 1e305);
});

test('every exposed unit can be used and reversed without losing its dimension', () => {
  for (const category of UNIT_CATEGORIES) {
    for (const unit of category.units) {
      const converted = calculated(convert(category.id, 123.456, unit.value, category.baseUnit));
      const roundTrip = calculated(convert(category.id, converted.values.convertedValue, category.baseUnit, unit.value));
      near(roundTrip.values.convertedValue, 123.456);
    }
  }
});

test('exported specs have usable defaults, distinct IDs and immutable unit metadata', () => {
  assert.equal(EXTRA_TOOLBOX_DEFINITIONS.length, 2);
  assert.equal(new Set(EXTRA_TOOLBOX_DEFINITIONS.map(spec => spec.slug)).size, 2);
  for (const spec of EXTRA_TOOLBOX_DEFINITIONS) {
    assert.ok(Object.isFrozen(spec)); assert.ok(Object.isFrozen(spec.defaults));
    assert.ok(spec.title && spec.label && spec.icon); calculated(calculateExtraTool(spec.id, spec.defaults));
    assert.ok(spec.fields.every(field => field.key && field.label && field.type));
    assert.ok(spec.sourceRefs.every(ref => ref.url.startsWith('https://')));
  }
  for (const category of UNIT_CATEGORIES) {
    assert.ok(Object.isFrozen(category.units)); assert.ok(Object.isFrozen(category.units[0]));
    assert.equal(new Set(category.units.map(unit => unit.value)).size, category.units.length);
    assert.ok(category.units.some(unit => unit.value === category.baseUnit));
    assert.ok(category.units.every(unit => Number.isFinite(unit.factorToBase) && unit.factorToBase > 0));
  }
});

test('calculations are repeatable, preserve input records and reject unsupported calls', () => {
  const input = Object.freeze({address: '192.168.1.50', prefix: '/24'});
  assert.deepEqual(calculateExtraTool('ipv4-subnet', input), calculateExtraTool('ipv4-subnet', input));
  assert.deepEqual(input, {address: '192.168.1.50', prefix: '/24'});
  const units = Object.freeze({category: 'data', value: '1', fromUnit: 'GB', toUnit: 'GiB'});
  assert.deepEqual(calculateExtraTool('unit-converter', units), calculateExtraTool('unit-converter', units));
  for (const value of [null, [], '1', 1, false]) invalid(calculateExtraTool('ipv4-subnet', value), 'input');
  invalid(calculateExtraTool('unknown', {}), 'calculator');
});
