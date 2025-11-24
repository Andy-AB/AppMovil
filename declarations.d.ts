declare module 'react-native-chart-kit' {
  import type { ComponentType } from 'react';
    import type { ViewProps } from 'react-native';

  export const BarChart: ComponentType<any & ViewProps>;
  export const LineChart: ComponentType<any & ViewProps>;
  export const PieChart: ComponentType<any & ViewProps>;
  export const ProgressChart: ComponentType<any & ViewProps>;
  export const StackedBarChart: ComponentType<any & ViewProps>;
  const _default: any;
  export default _default;
}
