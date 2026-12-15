// Every page is built in the language of its address. Pages are built one at a time, so one setting
// is enough (Astro's build.concurrency must stay 1).
import { defineMiddleware } from 'astro:middleware';
import { configureTools } from '@pshetye/tools/config';
import { split } from './lib/languages';

export const onRequest = defineMiddleware((context, next) => {
  configureTools({ language: split(context.url.pathname).code });
  return next();
});
