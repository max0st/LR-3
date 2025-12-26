import { loadPyodide } from 'pyodide';
import type { PyodideInterface } from 'pyodide';
import type { SatelliteData, Position } from '../types';
import { calculateDistance } from '../calculations/analytical';
import gpsCalculationsPy from './gps_calculations.py?raw';

let pyodideInstance: PyodideInterface | null = null;
let initPromise: Promise<PyodideInterface> | null = null;

export async function initPyodide(): Promise<PyodideInterface> {
  if (pyodideInstance) {
    return pyodideInstance;
  }

  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    console.log('Initializing Pyodide...');
    const pyodide = await loadPyodide({
      indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.29.0/full/',
    });

    console.log('Loading numpy and scipy...');
    await pyodide.loadPackage(['numpy', 'scipy']);

    console.log('Loading GPS calculations module...');
    await pyodide.runPythonAsync(gpsCalculationsPy);

    pyodideInstance = pyodide;
    console.log('Pyodide initialized successfully');
    return pyodide;
  })();

  return initPromise;
}

export async function calculateNumericalPosition(satellites: SatelliteData[]): Promise<Position | null> {
  if (satellites.length < 3) {
    return null;
  }

  try {
    const pyodide = await initPyodide();

    // Calculate distances and prepare data for Python
    const satellitesData = satellites.map(sat => {
      const distance = calculateDistance(sat);
      return [sat.x, sat.y, distance];
    });

    // Set the data in Python scope
    pyodide.globals.set('satellites_data', satellitesData);

    // Call the Python function
    const result = await pyodide.runPythonAsync(`
calculate_position(satellites_data)
    `);

    // Extract the result
    const position = result.toJs();

    return {
      x: position[0],
      y: position[1],
      method: 'numerical',
      timestamp: Date.now(),
    };
  } catch (error) {
    console.error('Error in numerical calculation:', error);
    return null;
  }
}
