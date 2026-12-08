import { describe, it, expect } from 'vitest';
import { greetingFor } from '../../src/screens/home.js';

describe('greetingFor', () => {
  it('ikut waktu', () => {
    expect(greetingFor(8).text).toBe('Selamat pagi!');
    expect(greetingFor(13).text).toBe('Selamat tengah hari!');
    expect(greetingFor(16).text).toBe('Selamat petang!');
    expect(greetingFor(21)).toEqual({ text: 'Selamat malam!', night: true });
    expect(greetingFor(3).night).toBe(true);
  });
});
