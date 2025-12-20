import styled from 'styled-components/native';

// Base styled components for the app
export const Container = styled.View`
  flex: 1;
  background-color: ${(props) => props.theme.background || '#fff'};
`;

export const ScrollContainer = styled.ScrollView`
  flex: 1;
  background-color: ${(props) => props.theme.background || '#fff'};
`;

export const CenterContainer = styled.View`
  flex: 1;
  justify-content: center;
  align-items: center;
  padding: 20px;
  background-color: ${(props) => props.theme.background || '#fff'};
`;

export const Row = styled.View`
  flex-direction: row;
  align-items: center;
`;

export const Column = styled.View`
  flex-direction: column;
`;

export const Spacer = styled.View<{ height?: number; width?: number }>`
  ${(props) => props.height && `height: ${props.height}px;`}
  ${(props) => props.width && `width: ${props.width}px;`}
`;

// Typography
export const Title = styled.Text<{ size?: number }>`
  font-family: 'System';
  font-size: ${(props) => props.size || 32}px;
  font-weight: 700;
  color: ${(props) => props.theme.text || '#000'};
  margin-bottom: 8px;
`;

export const Heading = styled.Text<{ size?: number }>`
  font-family: 'System';
  font-size: ${(props) => props.size || 24}px;
  font-weight: 600;
  color: ${(props) => props.theme.text || '#000'};
  margin-bottom: 8px;
`;

export const BodyText = styled.Text<{ size?: number }>`
  font-family: 'System';
  font-size: ${(props) => props.size || 16}px;
  font-weight: 400;
  color: ${(props) => props.theme.text || '#000'};
  line-height: 24px;
`;

export const Caption = styled.Text`
  font-family: 'System';
  font-size: 14px;
  font-weight: 400;
  color: ${(props) => props.theme.textSecondary || '#666'};
`;

// Buttons
export const Button = styled.TouchableOpacity<{ variant?: 'primary' | 'secondary' | 'outline' }>`
  padding: 16px 24px;
  border-radius: 12px;
  align-items: center;
  justify-content: center;
  background-color: ${(props) => {
    if (props.variant === 'outline') return 'transparent';
    if (props.variant === 'secondary') return props.theme.secondary || '#6c757d';
    return props.theme.primary || '#007AFF';
  }};
  ${(props) => props.variant === 'outline' && `border: 2px solid ${props.theme.primary || '#007AFF'};`}
`;

export const ButtonText = styled.Text<{ variant?: 'primary' | 'secondary' | 'outline' }>`
  font-family: 'System';
  font-size: 16px;
  font-weight: 600;
  color: ${(props) => {
    if (props.variant === 'outline') return props.theme.primary || '#007AFF';
    return '#fff';
  }};
`;

// Input
export const Input = styled.TextInput`
  width: 100%;
  padding: 16px;
  border-radius: 12px;
  border: 1px solid ${(props) => props.theme.border || '#e0e0e0'};
  background-color: ${(props) => props.theme.inputBackground || '#f8f9fa'};
  font-family: 'System';
  font-size: 16px;
  color: ${(props) => props.theme.text || '#000'};
`;

export const Label = styled.Text`
  font-family: 'System';
  font-size: 14px;
  font-weight: 500;
  color: ${(props) => props.theme.text || '#000'};
  margin-bottom: 8px;
`;

// Card
export const Card = styled.View<{ padding?: number }>`
  background-color: ${(props) => props.theme.cardBackground || '#fff'};
  border-radius: 16px;
  padding: ${(props) => props.padding || 16}px;
  shadow-color: #000;
  shadow-offset: 0px 2px;
  shadow-opacity: 0.1;
  shadow-radius: 8px;
  elevation: 3;
`;

// Tab Bar
export const TabBarContainer = styled.View`
  flex-direction: row;
  background-color: ${(props) => props.theme.tabBarBackground || '#fff'};
  border-top-width: 1px;
  border-top-color: ${(props) => props.theme.border || '#e0e0e0'};
  padding-bottom: 20px;
`;

export const TabButton = styled.TouchableOpacity<{ active?: boolean }>`
  flex: 1;
  align-items: center;
  justify-content: center;
  padding: 12px;
`;

export const TabLabel = styled.Text<{ active?: boolean }>`
  font-family: 'System';
  font-size: 12px;
  font-weight: ${(props) => (props.active ? '600' : '400')};
  color: ${(props) => (props.active ? props.theme.primary : props.theme.textSecondary) || '#000'};
  margin-top: 4px;
`;
