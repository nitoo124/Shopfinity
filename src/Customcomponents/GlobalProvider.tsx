"use client"
import { persistor, store } from "@/store/store"
import {Provider} from "react-redux"
import { PersistGate } from "redux-persist/integration/react"
import Loading from "./common/Loading"
function GlobalProvider({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div>
      <Provider store={store}>
        <PersistGate persistor={persistor} loading={<Loading/>}>
        {children}</PersistGate>
      </Provider>
      
    </div>
  )
}

export default GlobalProvider
