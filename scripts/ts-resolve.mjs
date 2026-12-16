// Lets Node run the mod's own .ts files as they are: the mod imports them without an extension, as the engine
// resolves them, and Node wants one. Node 22.18+ strips the types itself.
import { register } from 'node:module'

register(
  'data:text/javascript,' +
    encodeURIComponent(`
export async function resolve(specifier, context, next) {
  try {
    return await next(specifier, context)
  } catch (error) {
    if ((specifier.startsWith('./') || specifier.startsWith('../')) && !/\\.[cm]?[jt]sx?$/.test(specifier)) {
      return next(specifier + '.ts', context)
    }
    throw error
  }
}`),
)
