"use client"

import { usePathname } from 'next/navigation'

export default function ActivePathName() {

    const pathName  = usePathname();


    return (
      <div
      >

        PathName : {pathName}

      </div>
    )
}
