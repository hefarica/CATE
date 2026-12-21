// Node 24, solo para ejecutar sin instalaciones las aserciones del motor.
import {registerHooks} from 'node:module';
import './resolver.mjs';
registerHooks({resolve(id,ctx,next){if(id==='vitest')return {url:new URL('./aserciones.mjs',import.meta.url).href,shortCircuit:true};return next(id,ctx);}});
