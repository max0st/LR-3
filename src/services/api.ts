import axios from 'axios';
import type { EmulatorConfig } from '../types';
import { API_URL } from '../constants';

/**
 * Get current emulator configuration
 */
export async function getConfig(): Promise<EmulatorConfig> {
  const response = await axios.get(`${API_URL}/config`);
  return response.data;
}

/**
 * Update emulator configuration
 */
export async function updateConfig(config: EmulatorConfig): Promise<EmulatorConfig> {
  const response = await axios.post(`${API_URL}/config`, config, {
    headers: {
      'Content-Type': 'application/json'
    }
  });
  return response.data;
}
