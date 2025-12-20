import 'styled-components/native';
import { Theme } from '../constants/styled-theme';

declare module 'styled-components/native' {
  export interface DefaultTheme extends Theme {}
}
