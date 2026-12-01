/** Pure offline calculations. Nothing here probes a network or changes equipment. */
export const EXTRA_TOOLBOX_CALCULATOR_VERSION = '2026-12-01.1';

const freeze = value => {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
};
const blank = value => value === undefined || value === null || typeof value === 'string' && !value.trim();
const display = value => String(Number(value.toPrecision(12)));
const IPV4_SIZE = 2 ** 32;

const sources = freeze({
  cidr: {
    title: 'IETF RFC 4632 — Classless Inter-domain Routing',
    url: 'https://www.rfc-editor.org/rfc/rfc4632.html',
    section: '3.1 Prefix notation; 5.1 default route',
    note: 'IPv4 prefixes run from /0 to /32. /32 identifies one address; 0.0.0.0/0 is the default route.'
  },
  pointToPoint: {
    title: 'IETF RFC 3021 — 31-Bit Prefixes on IPv4 Point-to-Point Links',
    url: 'https://www.rfc-editor.org/rfc/rfc3021.html',
    section: '2.1 Addressing; 2.2 Broadcast and Network Addresses',
    note: 'Both addresses of a /31 are endpoints on a supporting point-to-point link; neither is a subnet-directed broadcast.'
  },
  prefixes: {
    title: 'BIPM — SI prefixes',
    url: 'https://www.bipm.org/en/measurement-units/si-prefixes',
    section: 'Decimal multiples and submultiples'
  },
  length: {
    title: 'NIST — Revised Unit Conversion Factors',
    url: 'https://www.nist.gov/pml/us-surveyfoot/revised-unit-conversion-factors',
    note: 'Uses the international foot, exactly 0.3048 m, rather than the legacy U.S. survey foot.'
  },
  binary: {
    title: 'NIST — Prefixes for binary multiples',
    url: 'https://physics.nist.gov/cuu/Units/binary.html',
    section: 'Examples and comparisons with SI prefixes',
    note: '1 byte = 8 bits. Decimal k/M/G/T use powers of 1000; binary Ki/Mi/Gi/Ti use powers of 1024.'
  }
});

const unit = (value, name, factorToBase, symbol = value) => ({value, label: `${name} (${symbol})`, symbol, factorToBase});

/** Factors are relative to each category's baseUnit. Unit IDs are case-sensitive. */
export const UNIT_CATEGORIES = freeze([
  {id: 'length', label: 'Length', baseUnit: 'm', defaults: {fromUnit: 'm', toUnit: 'ft'}, units: [
    unit('mm', 'Millimetres', 0.001), unit('cm', 'Centimetres', 0.01), unit('m', 'Metres', 1),
    unit('km', 'Kilometres', 1000), unit('in', 'Inches', 0.0254), unit('ft', 'Feet', 0.3048),
    unit('yd', 'Yards', 0.9144), unit('mi', 'Miles', 1609.344)
  ]},
  {id: 'area', label: 'Area / conductor cross-section', baseUnit: 'm2', defaults: {fromUnit: 'mm2', toUnit: 'm2'}, units: [
    unit('mm2', 'Square millimetres', 1e-6, 'mm²'), unit('cm2', 'Square centimetres', 1e-4, 'cm²'),
    unit('m2', 'Square metres', 1, 'm²'), unit('km2', 'Square kilometres', 1e6, 'km²'),
    unit('in2', 'Square inches', 0.00064516, 'in²'), unit('ft2', 'Square feet', 0.09290304, 'ft²'),
    unit('yd2', 'Square yards', 0.83612736, 'yd²'), unit('ha', 'Hectares', 10000)
  ]},
  {id: 'current', label: 'Current', baseUnit: 'A', defaults: {fromUnit: 'mA', toUnit: 'A'}, units: [
    unit('uA', 'Microamperes', 1e-6, 'µA'), unit('mA', 'Milliamperes', 0.001),
    unit('A', 'Amperes', 1), unit('kA', 'Kiloamperes', 1000)
  ]},
  {id: 'power', label: 'Power', baseUnit: 'W', defaults: {fromUnit: 'W', toUnit: 'kW'}, units: [
    unit('mW', 'Milliwatts', 0.001), unit('W', 'Watts', 1), unit('kW', 'Kilowatts', 1000), unit('MW', 'Megawatts', 1e6)
  ]},
  {id: 'resistance', label: 'Resistance', baseUnit: 'ohm', defaults: {fromUnit: 'kohm', toUnit: 'ohm'}, units: [
    unit('mohm', 'Milliohms', 0.001, 'mΩ'), unit('ohm', 'Ohms', 1, 'Ω'),
    unit('kohm', 'Kilohms', 1000, 'kΩ'), unit('Mohm', 'Megohms', 1e6, 'MΩ')
  ]},
  {id: 'data', label: 'Data size (bits / bytes)', baseUnit: 'bit', defaults: {fromUnit: 'GB', toUnit: 'GiB'}, units: [
    unit('bit', 'Bits', 1), unit('B', 'Bytes', 8),
    unit('kbit', 'Kilobits — decimal', 1e3), unit('Mbit', 'Megabits — decimal', 1e6),
    unit('Gbit', 'Gigabits — decimal', 1e9), unit('Tbit', 'Terabits — decimal', 1e12),
    unit('kB', 'Kilobytes — decimal', 8e3), unit('MB', 'Megabytes — decimal', 8e6),
    unit('GB', 'Gigabytes — decimal', 8e9), unit('TB', 'Terabytes — decimal', 8e12),
    unit('Kibit', 'Kibibits — binary', 2 ** 10), unit('Mibit', 'Mebibits — binary', 2 ** 20),
    unit('Gibit', 'Gibibits — binary', 2 ** 30), unit('Tibit', 'Tebibits — binary', 2 ** 40),
    unit('KiB', 'Kibibytes — binary', 8 * 2 ** 10), unit('MiB', 'Mebibytes — binary', 8 * 2 ** 20),
    unit('GiB', 'Gibibytes — binary', 8 * 2 ** 30), unit('TiB', 'Tebibytes — binary', 8 * 2 ** 40)
  ]}
]);

export const EXTRA_TOOLBOX_DEFINITIONS = freeze([
  {
    id: 'ipv4-subnet', slug: 'subnet', title: 'IPv4 subnet calculator', label: 'IPv4 subnet calculator', icon: 'network',
    description: 'Find the network, mask, address range and host slots for an IPv4 address.',
    defaults: {address: '192.168.1.50', prefix: '24'},
    fields: [
      {key: 'address', label: 'IPv4 address', type: 'text', placeholder: '192.168.1.50', hint: 'Four decimal octets, without leading zeros. Enter the prefix separately.'},
      {key: 'prefix', label: 'Prefix or subnet mask', type: 'text', placeholder: '/24 or 255.255.255.0', hint: 'Use 0–32, /0–/32, or a contiguous dotted-decimal mask.'}
    ],
    sourceRefs: [sources.cidr, sources.pointToPoint]
  },
  {
    id: 'unit-converter', slug: 'units', title: 'Unit converter', label: 'Unit converter', icon: 'convert',
    description: 'Convert length, area, current, power, resistance and decimal or binary data sizes.',
    defaults: {category: 'length', value: '1', fromUnit: 'm', toUnit: 'ft'},
    fields: [
      {key: 'category', label: 'Measurement', type: 'select', options: UNIT_CATEGORIES.map(category => ({value: category.id, label: category.label}))},
      {key: 'value', label: 'Value', type: 'number', step: 'any', hint: 'Enter one number; choose its unit below.'},
      {key: 'fromUnit', label: 'From', type: 'select', options: UNIT_CATEGORIES[0].units},
      {key: 'toUnit', label: 'To', type: 'select', options: UNIT_CATEGORIES[0].units}
    ],
    sourceRefs: [sources.prefixes, sources.length, sources.binary]
  }
]);

function context(kind) {
  const errors = {}, missing = new Set();
  const error = (key, message, isMissing = false) => {
    errors[key] = message;
    if (isMissing) missing.add(key);
    return null;
  };
  return {
    error,
    hasErrors: () => Object.keys(errors).length > 0,
    finish: (extra = {}) => {
      const invalid = Object.keys(errors).length > 0;
      return {
        kind, calculatorVersion: EXTRA_TOOLBOX_CALCULATOR_VERSION,
        status: invalid ? Object.keys(errors).every(key => missing.has(key)) ? 'needs_context' : 'invalid' : 'calculated',
        summary: invalid ? 'Check the highlighted inputs.' : '',
        errors: {...errors}, values: {}, results: [], notes: [], warnings: [], assumptions: [], formulas: [], sourceRefs: [],
        ...(!invalid ? extra : {})
      };
    }
  };
}

function ipv4Number(raw) {
  if (typeof raw !== 'string') return null;
  const text = raw.trim();
  // Reject abbreviated, hex and leading-zero/octal-looking address spellings.
  if (!/^(?:0|[1-9]\d{0,2})(?:\.(?:0|[1-9]\d{0,2})){3}$/.test(text)) return null;
  const octets = text.split('.').map(Number);
  if (octets.some(octet => octet > 255)) return null;
  return octets.reduce((address, octet) => address * 256 + octet, 0);
}

const ipv4Text = value => [24, 16, 8, 0].map(bits => Math.floor(value / 2 ** bits) % 256).join('.');

function prefixLength(raw) {
  if (typeof raw === 'number') return Number.isInteger(raw) && raw >= 0 && raw <= 32 ? raw : null;
  if (typeof raw !== 'string') return null;
  const text = raw.trim();
  if (/^\/?(?:0|[1-9]\d?)$/.test(text)) {
    const value = Number(text.replace(/^\//, ''));
    return value <= 32 ? value : null;
  }
  const mask = ipv4Number(text);
  if (mask === null) return null;
  const hostBits = Math.log2(IPV4_SIZE - mask);
  return Number.isInteger(hostBits) ? 32 - hostBits : null;
}

function subnet(input) {
  const c = context('ipv4-subnet');
  const address = ipv4Number(input.address), prefix = prefixLength(input.prefix);
  if (address === null) c.error('address', 'Enter four decimal octets from 0 to 255, without leading zeros (for example 192.168.1.50).', blank(input.address));
  if (prefix === null) c.error('prefix', 'Enter a prefix from 0 to 32 or a contiguous mask such as 255.255.255.0.', blank(input.prefix));
  if (c.hasErrors()) return c.finish();

  // Arithmetic avoids JavaScript's signed 32-bit shifts and the /0 shift-by-32 trap.
  const totalAddresses = 2 ** (32 - prefix), network = Math.floor(address / totalAddresses) * totalAddresses;
  const last = network + totalAddresses - 1, networkAddress = ipv4Text(network), lastAddress = ipv4Text(last);
  const subnetMask = ipv4Text(IPV4_SIZE - totalAddresses), wildcardMask = ipv4Text(totalAddresses - 1);
  const cidr = `${networkAddress}/${prefix}`, warnings = [];
  let firstHost = null, lastHost = null, usableHosts = null, broadcastAddress = null, addressRole;

  if (prefix === 0) {
    addressRole = 'Inside the default-route prefix';
    warnings.push('/0 covers all IPv4 address space and represents the default route. It is not a LAN host allocation; no assignable host range is inferred.');
  } else if (prefix === 31) {
    firstHost = networkAddress; lastHost = lastAddress; usableHosts = 2;
    addressRole = 'Point-to-point endpoint';
    warnings.push('The two /31 endpoints apply only to a point-to-point link whose equipment supports RFC 3021. There is no subnet-directed broadcast.');
  } else if (prefix === 32) {
    firstHost = networkAddress; lastHost = networkAddress; usableHosts = 1;
    addressRole = 'Single address / host route';
    warnings.push('/32 identifies one address (a host route); it does not describe a multi-host LAN or provide a subnet-directed broadcast.');
  } else {
    firstHost = ipv4Text(network + 1); lastHost = ipv4Text(last - 1); usableHosts = totalAddresses - 2;
    broadcastAddress = lastAddress;
    addressRole = address === network ? 'Network address (not a host)' : address === last ? 'Broadcast address (not a host)' : 'Host position in this prefix';
    if (address === network || address === last) warnings.push('The entered address is the network or broadcast address for this prefix, rather than an ordinary host address.');
  }

  const assumptions = [
    'Host slots are calculated from the prefix, before special-purpose address restrictions or existing assignments. They do not prove an address is available or reachable.',
    'No gateway, DHCP range, VLAN or device compatibility is inferred. The calculation does not contact any device.'
  ];
  const results = [
    ['Network / prefix', cidr, ''], ['Subnet mask', subnetMask, ''], ['Wildcard mask', wildcardMask, ''],
    ['First address in block', networkAddress, ''], ['Last address in block', lastAddress, ''],
    ['Addresses in block', totalAddresses, ''], ['Entered address role', addressRole, '']
  ];
  if (firstHost !== null) results.push(
    [prefix === 31 ? 'First endpoint' : prefix === 32 ? 'Single address' : 'First host slot', firstHost, ''],
    ...(prefix === 32 ? [] : [[prefix === 31 ? 'Last endpoint' : 'Last host slot', lastHost, '']]),
    ['Host slots before address restrictions', usableHosts, '']
  );
  results.push(['Subnet-directed broadcast', broadcastAddress ?? (prefix === 0 ? 'Not inferred for /0' : 'None'), '']);

  return c.finish({
    summary: prefix === 0 ? `${cidr} — default route, ${totalAddresses} addresses.` : `${cidr} — ${usableHosts} ${prefix === 31 ? 'point-to-point endpoints' : prefix === 32 ? 'address' : 'host slots'}.`,
    values: {address: ipv4Text(address), prefixLength: prefix, cidr, networkAddress, subnetMask, wildcardMask, firstAddress: networkAddress, lastAddress, totalAddresses, firstHost, lastHost, usableHosts, broadcastAddress, addressRole},
    results, warnings, assumptions, notes: [...warnings, ...assumptions],
    formulas: ['Block size = 2^(32 − prefix length)', 'Network = floor(address integer ÷ block size) × block size', 'Last address = network + block size − 1', '/1–/30 host slots = block size − 2; /31 = 2 point-to-point endpoints; /32 = 1 address'],
    sourceRefs: prefix === 31 ? [sources.cidr, sources.pointToPoint] : [sources.cidr]
  });
}

function finiteNumber(raw, c) {
  if (blank(raw)) return c.error('value', 'Enter a value to convert.', true);
  if (!['string', 'number'].includes(typeof raw)) return c.error('value', 'Enter one number, without a unit or separators.');
  const text = String(raw).trim();
  if (text.length > 128 || !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(text)) return c.error('value', 'Enter one number, without a unit or separators.');
  const value = Number(text);
  if (!Number.isFinite(value)) return c.error('value', 'Enter a finite number within the supported range.');
  if (value === 0 && /[1-9]/.test(text.split(/e/i)[0])) return c.error('value', 'This value is too small to represent without rounding it to zero.');
  return value === 0 ? 0 : value;
}

function convert(input) {
  const c = context('unit-converter'), category = UNIT_CATEGORIES.find(value => value.id === input.category);
  if (!category) c.error('category', 'Choose a supported measurement.', blank(input.category));
  const value = finiteNumber(input.value, c);
  const from = category?.units.find(unit => unit.value === input.fromUnit), to = category?.units.find(unit => unit.value === input.toUnit);
  if (category && !from) c.error('fromUnit', 'Choose a source unit from this measurement.', blank(input.fromUnit));
  if (category && !to) c.error('toUnit', 'Choose a destination unit from this measurement.', blank(input.toUnit));
  if (category?.id === 'data' && value !== null && value < 0) c.error('value', 'Data size must be zero or greater.');
  if (c.hasErrors()) return c.finish();

  // Form the ratio first so a finite result is not lost to intermediate overflow.
  const conversionFactor = from.factorToBase / to.factorToBase;
  const output = value * conversionFactor;
  if (!Number.isFinite(output)) return c.error('value', 'The converted result is outside the supported finite range.'), c.finish();
  if (value !== 0 && output === 0) return c.error('value', 'The converted result is too small to represent without rounding it to zero.'), c.finish();
  const convertedValue = output === 0 ? 0 : output;
  const assumptions = ['Converts between units of the same measurement. Display text is rounded to 12 significant digits; stored numeric results retain JavaScript floating-point precision.'];
  const sourceRefs = [sources.prefixes];
  if (category.id === 'length' || category.id === 'area') {
    assumptions.push('Inches, feet, yards and miles use the international foot (exactly 0.3048 m), not the legacy U.S. survey foot. Area conversion uses squared length factors.');
    sourceRefs.push(sources.length);
  }
  if (category.id === 'data') {
    assumptions.push('1 byte (B) = 8 bits. Decimal k/M/G/T mean powers of 1000; binary Ki/Mi/Gi/Ti mean powers of 1024. This converts data size, not a data-transfer rate.');
    sourceRefs.push(sources.binary);
  }
  return c.finish({
    summary: `${display(value)} ${from.symbol} = ${display(convertedValue)} ${to.symbol}`,
    values: {category: category.id, inputValue: value, fromUnit: from.value, toUnit: to.value, convertedValue, conversionFactor},
    results: [['Converted value', convertedValue, to.symbol], ['Entered value', value, from.symbol], ['Conversion factor', conversionFactor, `${to.symbol} per ${from.symbol}`]],
    notes: assumptions, assumptions,
    formulas: ['Converted value = entered value × source factor ÷ destination factor', `1 ${from.symbol} = ${display(conversionFactor)} ${to.symbol}`],
    sourceRefs
  });
}

export function calculateExtraTool(kind, input = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    const c = context(kind); c.error('input', 'Enter a calculator input record.'); return c.finish();
  }
  if (kind === 'ipv4-subnet') return subnet(input);
  if (kind === 'unit-converter') return convert(input);
  const c = context(kind); c.error('calculator', 'Choose a supported calculator.'); return c.finish();
}
