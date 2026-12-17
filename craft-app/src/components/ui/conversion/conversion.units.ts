export type Unit = {
  id: string
  name: string
  symbol: string
  /** How many of the first unit of its kind it holds. */
  factor: number
  /** Where its zero lies, in the first unit of its kind. Only temperatures need one. */
  offset?: number
}

const unit = (id: string, name: string, symbol: string, factor: number, offset?: number): Unit => ({
  id,
  name,
  symbol,
  factor,
  offset,
})

export const UNITS = {
  Length: [
    unit('m', 'Meters', 'm', 1),
    unit('km', 'Kilometers', 'km', 1000),
    unit('cm', 'Centimeters', 'cm', 0.01),
    unit('mm', 'Millimeters', 'mm', 0.001),
    unit('mi', 'Miles', 'mi', 1609.344),
    unit('yd', 'Yards', 'yd', 0.9144),
    unit('ft', 'Feet', 'ft', 0.3048),
    unit('in', 'Inches', 'in', 0.0254),
  ],
  Area: [
    unit('m2', 'Square meters', 'm²', 1),
    unit('km2', 'Square kilometers', 'km²', 1e6),
    unit('ha', 'Hectares', 'ha', 1e4),
    unit('ac', 'Acres', 'ac', 4046.8564224),
    unit('ft2', 'Square feet', 'ft²', 0.09290304),
  ],
  Volume: [
    unit('l', 'Liters', 'l', 1),
    unit('ml', 'Milliliters', 'ml', 0.001),
    unit('m3', 'Cubic meters', 'm³', 1000),
    unit('gal', 'US gallons', 'gal', 3.785411784),
    unit('cup', 'US cups', 'cup', 0.2365882365),
    unit('floz', 'US fluid ounces', 'fl oz', 0.0295735295625),
  ],
  Mass: [
    unit('kg', 'Kilograms', 'kg', 1),
    unit('g', 'Grams', 'g', 0.001),
    unit('t', 'Tonnes', 't', 1000),
    unit('lb', 'Pounds', 'lb', 0.45359237),
    unit('oz', 'Ounces', 'oz', 0.028349523125),
  ],
  Temperature: [
    unit('c', 'Celsius', '°C', 1, 0),
    unit('f', 'Fahrenheit', '°F', 5 / 9, -160 / 9),
    unit('k', 'Kelvin', 'K', 1, -273.15),
  ],
  Speed: [
    unit('mps', 'Meters per second', 'm/s', 1),
    unit('kmh', 'Kilometers per hour', 'km/h', 1 / 3.6),
    unit('mph', 'Miles per hour', 'mph', 0.44704),
    unit('kn', 'Knots', 'kn', 1852 / 3600),
  ],
  Time: [
    unit('s', 'Seconds', 's', 1),
    unit('min', 'Minutes', 'min', 60),
    unit('h', 'Hours', 'h', 3600),
    unit('d', 'Days', 'd', 86400),
    unit('wk', 'Weeks', 'wk', 604800),
  ],
  Data: [
    unit('mb', 'Megabytes', 'MB', 1),
    unit('kb', 'Kilobytes', 'kB', 0.001),
    unit('gb', 'Gigabytes', 'GB', 1000),
    unit('tb', 'Terabytes', 'TB', 1e6),
    unit('mib', 'Mebibytes', 'MiB', 1.048576),
    unit('gib', 'Gibibytes', 'GiB', 1073.741824),
  ],
  Energy: [
    unit('kj', 'Kilojoules', 'kJ', 1),
    unit('kcal', 'Kilocalories', 'kcal', 4.184),
    unit('kwh', 'Kilowatt hours', 'kWh', 3600),
  ],
  Power: [
    unit('kw', 'Kilowatts', 'kW', 1),
    unit('w', 'Watts', 'W', 0.001),
    unit('hp', 'Horsepower', 'hp', 0.745699872),
    unit('ps', 'Metric horsepower', 'PS', 0.73549875),
  ],
  Pressure: [
    unit('bar', 'Bar', 'bar', 1),
    unit('hpa', 'Hectopascals', 'hPa', 0.001),
    unit('psi', 'Pounds per square inch', 'psi', 0.0689475729),
    unit('atm', 'Atmospheres', 'atm', 1.01325),
  ],
  Angle: [
    unit('deg', 'Degrees', '°', 1),
    unit('rad', 'Radians', 'rad', 180 / Math.PI),
    unit('turn', 'Turns', 'turn', 360),
  ],
} as const satisfies Record<string, readonly Unit[]>

export type UnitKind = keyof typeof UNITS
