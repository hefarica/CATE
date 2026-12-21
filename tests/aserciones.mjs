// Subconjunto de aserciones del archivo original compatible con node:test.
export {describe,it} from 'node:test';
import assert from 'node:assert/strict';
const every=Symbol('every');
export const expect=(x)=>({
 toBe:y=>assert.equal(x,y),
 toBeCloseTo:(y,n=2)=>assert.ok(Math.abs(x-y)<.5*10**(-n),x+' ≈ '+y),
 toBeGreaterThan:y=>assert.ok(x>y,x+' > '+y),
 toBeGreaterThanOrEqual:y=>assert.ok(x>=y,x+' ≥ '+y),
 toBeLessThan:y=>assert.ok(x<y,x+' < '+y),
 toBeTruthy:()=>assert.ok(x),
 toContain:y=>assert.ok(x.includes(y)),
 toEqual:y=>{if(y&&y[every])return y[every].forEach(z=>assert.ok(x.includes(z)));assert.deepEqual(x,y);},
 toHaveLength:l=>assert.equal(x.length,l),
 toMatchObject:y=>assert.partialDeepStrictEqual(x,y),
 toThrow:()=>assert.throws(x)
});
expect.arrayContaining=a=>({[every]:a});
