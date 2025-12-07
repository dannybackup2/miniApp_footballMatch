import Taro from '@tarojs/taro';
import { TideResponse } from '../types/tide';

const BASE_URL = 'https://marine-api.open-meteo.com/v1/marine';

export const getTideData = async (): Promise<TideResponse> => {
  const url = `${BASE_URL}?latitude=36.0649&longitude=120.3804&hourly=sea_level_height_msl&timezone=Asia%2FSingapore&forecast_days=7`;

  try {
    const response = await Taro.request<TideResponse>({
      url,
      method: 'GET',
      dataType: 'json',
      timeout: 10000,
    });

    if (response.statusCode === 200 && response.data) {
      return response.data;
    } else {
      throw new Error(`API returned status ${response.statusCode}`);
    }
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : String(error);
    throw new Error(`API Error: ${errMsg}`);
  }
};
