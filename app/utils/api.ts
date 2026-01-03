import { Alert } from 'react-native';
import { createApiRequest } from '../db/apiRequests';

type PrivacyMode = 'green' | 'yellow' | 'red';

interface ApiCallConfig {
  userId: string;
  privacyMode: PrivacyMode;
  endpoint: string;
  requestData?: any;
  apiType: 'scan-food' | 'suggestions';
}

const PRIVACY_MODE_RESTRICTIONS = {
  red: [] as string[],
  yellow: ['scan-food'],
  green: ['scan-food', 'suggestions'],
};

const PRIVACY_MODE_LABELS = {
  red: 'Maximum Privacy',
  yellow: 'Balanced',
  green: 'Full Features',
};

/**
 * Centralized API call handler that:
 * 1. Checks privacy mode permissions
 * 2. Makes the API request
 * 3. Logs the request to database
 */
export async function makeApiCall<T>(
  config: ApiCallConfig,
  apiCall: () => Promise<T>
): Promise<T | null> {
  const { userId, privacyMode, endpoint, requestData, apiType } = config;

  // Check if this API type is allowed in current privacy mode
  const allowedApis = PRIVACY_MODE_RESTRICTIONS[privacyMode];
  
  if (!allowedApis.includes(apiType)) {
    Alert.alert(
      'Privacy Mode Restriction',
      `This feature is not available in ${PRIVACY_MODE_LABELS[privacyMode]} mode. ` +
      `Please change your privacy settings to use this feature.`,
      [{ text: 'OK' }]
    );
    return null;
  }

  try {
    // Make the API call
    const result = await apiCall();

    // Log successful API request to database
    await createApiRequest({
      user_id: userId,
      endpoint,
      request_data: requestData ? JSON.stringify(requestData) : null,
      privacy_mode: privacyMode,
    });

    return result;
  } catch (error) {
    // Still log failed requests
    await createApiRequest({
      user_id: userId,
      endpoint,
      request_data: requestData ? JSON.stringify({ error: String(error) }) : null,
      privacy_mode: privacyMode,
    });

    throw error;
  }
}

/**
 * Check if an API type is allowed in current privacy mode without making a call
 */
export function isApiAllowed(privacyMode: PrivacyMode, apiType: 'scan-food' | 'suggestions'): boolean {
  return PRIVACY_MODE_RESTRICTIONS[privacyMode].includes(apiType);
}
