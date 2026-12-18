import { ref, computed, watch } from 'vue';
import { defineStore } from 'pinia';
import { lightTheme, darkTheme } from 'naive-ui';

export const useThemeStore = defineStore('theme', () => {
  const LS_KEY = 'default-theme';
  const themes = {
    light: 'light',
    dark: 'dark',
  };

  const theme = ref(localStorage.getItem(LS_KEY) || themes.light);

  const toggleTheme = () => {
    const value = theme.value === themes.light ? themes.dark : themes.light;
    theme.value = value;

    localStorage.setItem(LS_KEY, value);
  };

  const themeTitle = computed(() => {
    return `Alterar para tema ${
      theme.value === themes.light ? 'escuro' : 'claro'
    }`;
  });

  const colors = {
    white: '#FFF',
    dark: {
      primary: '#222',
    },
    light: {
      primary: '#F8F8F8',
    },
  };

  watch(
    theme,
    (newValue) => {
      const root = document.documentElement;
      root.dataset.theme = newValue;
      root.style.setProperty(
        '--primary-color',
        newValue === themes.dark ? '#63e2b7' : '#18A058'
      );
      root.style.setProperty(
        '--primary-color-transparent',
        newValue === themes.dark
          ? 'rgba(99, 226, 183, 0.12)'
          : 'rgba(24, 160, 88, 0.1)'
      );
    },
    { immediate: true }
  );

  /**
  //    * @type import('naive-ui').GlobalThemeOverrides
  //    */
  const customDarkTheme = {
    ...darkTheme,
    common: {
      ...darkTheme.common,
      primaryColor: colors.white,
      baseColor: colors.dark.primary,
    },
  };

  /**
  //    * @type import('naive-ui').GlobalThemeOverrides
  //    */
  const customLightTheme = {
    ...lightTheme,
    common: {
      ...lightTheme.common,
      primaryColor: colors.dark.primary,
      baseColor: colors.white,
    },
  };

  return {
    theme,
    toggleTheme,
    themes,
    themeTitle,
    customDarkTheme,
    customLightTheme,
    colors,
  };
});

/* 
actionColor
: 
"rgba(255, 255, 255, 0.06)"
avatarColor
: 
"rgba(255, 255, 255, 0.18)"
baseColor
: 
"#222"
bodyColor
: 
"rgb(16, 16, 20)"
borderColor
: 
"rgba(255, 255, 255, 0.24)"
borderRadius
: 
"3px"
borderRadiusSmall
: 
"2px"
boxShadow1
: 
"0 1px 2px -2px rgba(0, 0, 0, .24), 0 3px 6px 0 rgba(0, 0, 0, .18), 0 5px 12px 4px rgba(0, 0, 0, .12)"
boxShadow2
: 
"0 3px 6px -4px rgba(0, 0, 0, .24), 0 6px 12px 0 rgba(0, 0, 0, .16), 0 9px 18px 8px rgba(0, 0, 0, .10)"
boxShadow3
: 
"0 6px 16px -9px rgba(0, 0, 0, .08), 0 9px 28px 0 rgba(0, 0, 0, .05), 0 12px 48px 16px rgba(0, 0, 0, .03)"
buttonColor2
: 
"rgba(255, 255, 255, .08)"
buttonColor2Hover
: 
"rgba(255, 255, 255, .12)"
buttonColor2Pressed
: 
"rgba(255, 255, 255, .08)"
cardColor
: 
"rgb(24, 24, 28)"
clearColor
: 
"rgba(255, 255, 255, 0.38)"
clearColorHover
: 
"rgba(255, 255, 255, 0.48)"
clearColorPressed
: 
"rgba(255, 255, 255, 0.3)"
closeColorHover
: 
"rgba(255, 255, 255, .12)"
closeColorPressed
: 
"rgba(255, 255, 255, .08)"
closeIconColor
: 
"rgba(255, 255, 255, 0.52)"
closeIconColorHover
: 
"rgba(255, 255, 255, 0.52)"
closeIconColorPressed
: 
"rgba(255, 255, 255, 0.52)"
codeColor
: 
"rgba(255, 255, 255, 0.12)"
cubicBezierEaseIn
: 
"cubic-bezier(.4, 0, 1, 1)"
cubicBezierEaseInOut
: 
"cubic-bezier(.4, 0, .2, 1)"
cubicBezierEaseOut
: 
"cubic-bezier(0, 0, .2, 1)"
dividerColor
: 
"rgba(255, 255, 255, 0.09)"
errorColor
: 
"#e88080"
errorColorHover
: 
"#e98b8b"
errorColorPressed
: 
"#e57272"
errorColorSuppl
: 
"rgb(208, 58, 82)"
fontFamily
: 
"v-sans, system-ui, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif, \"Apple Color Emoji\", \"Segoe UI Emoji\", \"Segoe UI Symbol\""
fontFamilyMono
: 
"v-mono, SFMono-Regular, Menlo, Consolas, Courier, monospace"
fontSize
: 
"14px"
fontSizeHuge
: 
"16px"
fontSizeLarge
: 
"15px"
fontSizeMedium
: 
"14px"
fontSizeMini
: 
"12px"
fontSizeSmall
: 
"14px"
fontSizeTiny
: 
"12px"
fontWeight
: 
"400"
fontWeightStrong
: 
"500"
heightHuge
: 
"46px"
heightLarge
: 
"40px"
heightMedium
: 
"34px"
heightMini
: 
"16px"
heightSmall
: 
"28px"
heightTiny
: 
"22px"
hoverColor
: 
"rgba(255, 255, 255, 0.09)"
iconColor
: 
"rgba(255, 255, 255, 0.38)"
iconColorDisabled
: 
"rgba(255, 255, 255, 0.28)"
iconColorHover
: 
"rgba(255, 255, 255, 0.475)"
iconColorPressed
: 
"rgba(255, 255, 255, 0.30400000000000005)"
infoColor
: 
"#70c0e8"
infoColorHover
: 
"#8acbec"
infoColorPressed
: 
"#66afd3"
infoColorSuppl
: 
"rgb(56, 137, 197)"
inputColor
: 
"rgba(255, 255, 255, 0.1)"
inputColorDisabled
: 
"rgba(255, 255, 255, 0.06)"
invertedColor
: 
"#000"
lineHeight
: 
"1.6"
modalColor
: 
"rgb(44, 44, 50)"
name
: 
"common"
opacity1
: 
"0.9"
opacity2
: 
"0.82"
opacity3
: 
"0.52"
opacity4
: 
"0.38"
opacity5
: 
"0.28"
opacityDisabled
: 
"0.38"
placeholderColor
: 
"rgba(255, 255, 255, 0.38)"
placeholderColorDisabled
: 
"rgba(255, 255, 255, 0.28)"
popoverColor
: 
"rgb(72, 72, 78)"
pressedColor
: 
"rgba(255, 255, 255, 0.05)"
primaryColor
: 
"#FFF"
primaryColorHover
: 
"#7fe7c4"
primaryColorPressed
: 
"#5acea7"
primaryColorSuppl
: 
"rgb(42, 148, 125)"
progressRailColor
: 
"rgba(255, 255, 255, 0.12)"
railColor
: 
"rgba(255, 255, 255, 0.2)"
scrollbarBorderRadius
: 
"5px"
scrollbarColor
: 
"rgba(255, 255, 255, 0.2)"
scrollbarColorHover
: 
"rgba(255, 255, 255, 0.3)"
scrollbarHeight
: 
"5px"
scrollbarWidth
: 
"5px"
successColor
: 
"#63e2b7"
successColorHover
: 
"#7fe7c4"
successColorPressed
: 
"#5acea7"
successColorSuppl
: 
"rgb(42, 148, 125)"
tabColor
: 
"rgba(255, 255, 255, 0.04)"
tableColor
: 
"rgb(24, 24, 28)"
tableColorHover
: 
"rgba(255, 255, 255, 0.06)"
tableColorStriped
: 
"rgba(255, 255, 255, 0.05)"
tableHeaderColor
: 
"rgba(255, 255, 255, 0.06)"
tagColor
: 
"rgba(51, 51, 51, 1)"
textColor1
: 
"rgba(255, 255, 255, 0.9)"
textColor2
: 
"rgba(255, 255, 255, 0.82)"
textColor3
: 
"rgba(255, 255, 255, 0.52)"
textColorBase
: 
"#fff"
textColorDisabled
: 
"rgba(255, 255, 255, 0.38)"
warningColor
: 
"#f2c97d"
warningColorHover
: 
"#f5d599"
warningColorPressed
: 
"#e6c260"
warningColorSuppl
: 
"rgb(240, 138, 0)"

*/
