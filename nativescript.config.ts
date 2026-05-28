import { NativeScriptConfig } from '@nativescript/core';

export default {
  id: 'com.neavito.mobile',
  appResourcesPath: 'App_Resources',
  android: {
    v8Flags: '--expose_gc',
    markingMode: 'none',
  },
} satisfies NativeScriptConfig;
