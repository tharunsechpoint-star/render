import type { ReactNode } from 'react'

const ByPassComponent = ({children}: {children: ReactNode}) => {
  return (
    <>{children}</>
  )
}

export default ByPassComponent