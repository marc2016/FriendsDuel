import { compose } from './stack'

export default function startStack() {
  compose('build')
  try {
    compose('up', '--detach', '--wait')
  } catch (failure) {
    compose('down', '--volumes')
    throw failure
  }
  return () => {
    compose('down', '--volumes')
  }
}
