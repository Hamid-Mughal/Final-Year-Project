import React from 'react'
import "@/styles/Loader.css"


export default function Loader() {
    return (

        // <div className="spinner center" >
        //     <div className="spinner-blade"></div>
        //     <div className="spinner-blade"></div>
        //     <div className="spinner-blade"></div>
        //     <div className="spinner-blade"></div>
        //     <div className="spinner-blade"></div>
        //     <div className="spinner-blade"></div>
        //     <div className="spinner-blade"></div>
        //     <div className="spinner-blade"></div>
        //     <div className="spinner-blade"></div>
        //     <div className="spinner-blade"></div>
        //     <div className="spinner-blade"></div>
        //     <div className="spinner-blade"></div>
        // </div>
        <div className="flex items-center justify-center min-h-[500px]">
            <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
                <p className="mt-4 text-gray-600">Loading...</p>
            </div>
        </div>
       
    )
}


