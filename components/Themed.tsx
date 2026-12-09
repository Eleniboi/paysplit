import {
  Text as DefaultText,
  View as DefaultView,
  type TextProps as DefaultTextProps,
  type ViewProps as DefaultViewProps,
} from 'react-native';

type ThemeProps = {
  lightColor?: string;
  darkColor?: string;
};

export type TextProps = DefaultTextProps & ThemeProps;
export type ViewProps = DefaultViewProps & ThemeProps;

export function Text(props: TextProps) {
  const { lightColor, darkColor, ...otherProps } = props;

  return <DefaultText {...otherProps} />;
}

export function View(props: ViewProps) {
  const { lightColor, darkColor, ...otherProps } = props;

  return <DefaultView {...otherProps} />;
}