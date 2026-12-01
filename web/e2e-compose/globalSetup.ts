import { compose } from './stack'

export default function startStack() {
  compose('build')
  try {
    compose('up', '--detach', '--wait')
  } catch (failure) {
    console.error(compose('logs', '--no-color'))
    compose('down', '--volumes')
    throw failure
  }
  return () => {
    compose('down', '--volumes')
  }
}
