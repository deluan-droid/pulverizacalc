/**
 * Conversões puras de unidade. São auxiliares matemáticos (aceitam qualquer
 * número); a validação de domínio fica nas funções de cálculo.
 */

export const US_GALLON_L = 3.785411784;
export const PSI_PER_BAR = 14.503773773;
export const M2_PER_HA = 10_000;

/* vazão */
export const flowLmin_to_mLs = (flow_L_min: number): number => (flow_L_min * 1000) / 60;
export const flowmLs_to_Lmin = (flow_mL_s: number): number => (flow_mL_s * 60) / 1000;

/* velocidade */
export const speedKmh_to_ms = (speed_km_h: number): number => speed_km_h / 3.6;
export const speedMs_to_kmh = (speed_m_s: number): number => speed_m_s * 3.6;

/* pressão */
export const pressureBar_to_kPa = (pressure_bar: number): number => pressure_bar * 100;
export const pressureKPa_to_bar = (pressure_kPa: number): number => pressure_kPa / 100;
export const pressureBar_to_psi = (pressure_bar: number): number => pressure_bar * PSI_PER_BAR;
export const pressurePsi_to_bar = (pressure_psi: number): number => pressure_psi / PSI_PER_BAR;
export const pressureKPa_to_psi = (pressure_kPa: number): number => pressureBar_to_psi(pressureKPa_to_bar(pressure_kPa));
export const pressurePsi_to_kPa = (pressure_psi: number): number => pressureBar_to_kPa(pressurePsi_to_bar(pressure_psi));

/* área */
export const areaHa_to_m2 = (area_ha: number): number => area_ha * M2_PER_HA;
export const areaM2_to_ha = (area_m2: number): number => area_m2 / M2_PER_HA;

/* comprimento */
export const lengthM_to_cm = (length_m: number): number => length_m * 100;
export const lengthCm_to_m = (length_cm: number): number => length_cm / 100;

/* volume */
export const volumeML_to_L = (volume_mL: number): number => volume_mL / 1000;
export const volumeL_to_mL = (volume_L: number): number => volume_L * 1000;

/* vazão em mL/min */
export const flowLmin_to_mLmin = (flow_L_min: number): number => flow_L_min * 1000;
export const flowmLmin_to_Lmin = (flow_mL_min: number): number => flow_mL_min / 1000;

/* taxa de aplicação: galões US por acre <-> L/ha */
export const US_ACRE_M2 = 4046.8564224;
export const rateGpa_to_L_ha = (rate_gal_acre: number): number => (rate_gal_acre * US_GALLON_L) / (US_ACRE_M2 / M2_PER_HA);
export const rateL_ha_to_gpa = (rate_L_ha: number): number => (rate_L_ha * (US_ACRE_M2 / M2_PER_HA)) / US_GALLON_L;

/* tempo */
export const durationMin_to_h = (duration_min: number): number => duration_min / 60;
export const durationH_to_min = (duration_h: number): number => duration_h * 60;
export const durationMs_to_s = (duration_ms: number): number => duration_ms / 1000;

/* percentual <-> fração */
export const percent_to_fraction = (value_pct: number): number => value_pct / 100;
export const fraction_to_percent = (fraction: number): number => fraction * 100;
