import { compose } from './stack'

export default function startStack() {
  compose('up', '--detach', '--wait')
  return () => {
    compose('down', '--volumes')
  }
}
