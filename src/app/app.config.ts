import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { providePrimeNG } from 'primeng/config';
import { definePreset } from '@primeng/themes';
import Aura from '@primeng/themes/aura';

import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';

const MyPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50: '#F9D6D6',
      100: '#F9D6D6',
      200: '#F3ADAD',
      300: '#ED8585',
      400: '#E65C5C',
      500: '#C53334',
      600: '#A32B2C',
      700: '#812224',
      800: '#601A1C',
      900: '#3E1113'
    },
    slate: {
      0: '#FFFFFF',
      100: '#F7F7F7',
      200: '#D9D9D9',
      300: '#C4C4C4',
      400: '#B0B0B0',
      500: '#9C9C9C',
      600: '#888888',
      700: '#747474',
      800: '#606060',
      900: '#7A7A7A',
      950: '#000000'
    }
  },
  components: {
    button: {
      colorScheme: {
        light: {
          root: {
            paddingY: '12px',
            paddingX: '24px',
            raisedShadow: 'unset',
            lg: {
              paddingY: '16px',
              paddingX: '32px',
              iconOnlyWidth: '60px',
            },
            sm: {
              paddingY: '12px',
              paddingX: '24px',
            },
            secondary: {
              color: '{surface.950}',
              background: 'rgba(0, 0, 0, 0.03)',
              hover: {
                color: '{surface.0}',
                background: '{primary.500}'
              },
              active: {
                color: '{surface.0}',
                background: '{primary.500}'
              }
            },
          },
          outlined: {
            primary: {
              borderColor: '{primary.500}',
              hover: {
                background: '{surface.50}'
              }
            }
          }
        },
      },
    },
    inputtext: {
      colorScheme: {
        light: {
          root: {
            paddingY: '12px',
            paddingX: '32px',
            borderColor: '{surface.100}',
            hoverBorderColor: '{surface.200}',
            background: '{surface.100}',
            color: '{surface.900}',
            shadow: 'unset',
            sm: {
              fontSize: '14px',
              padding: {
                y: '6px',
                x: '12px'
              }
            }
          },
        },
      },
    },
    radiobutton: {
      colorScheme: {
        light: {
          root: {
            height: '17px',
            width: '17px',
            icon: {
              size: '13px',
              checked: {
                color: '{primary.500}',
                hover: {
                  color: '{primary.400}'
                }
              }
            },
            checked: {
              borderColor: '{surface.200}',
              background: '{surface.200}',
              hover: {
                borderColor: '{surface.200}',
                background: '{surface.200}',
              }
            },
            borderColor: '{surface.200}',
            background: '{surface.200}',
            hover: {
              background: '{surface.100}',
            },
            color: '{surface.900}',
            shadow: 'unset',
          },
        },
      },
    },
    dialog: {
      colorScheme: {
        light: {
          root: {
            color: '{surface.950}',
          },
        },
      },
    },
    checkbox: {
      colorScheme: {
        light: {
          root: {
            borderColor: '{primary.500}',
            borderRadius: '2px',
            width: '18px',
            height: '18px',
            hover: {
              borderColor: '{primary.700}'
            },
            icon: {
              checked: {
                color: 'transparent',
                hoverColor: 'transparent'
              }
            }
          },
        },
      },
    }
  }
});

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideClientHydration(withEventReplay()),
    provideAnimationsAsync(),
    providePrimeNG({
      theme: {
        preset: MyPreset,
        options: {
          darkModeSelector: false
        }
      }
    })]
};
