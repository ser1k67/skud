import { createBrowserRouter } from "react-router-dom";
import { HomePage } from "../../pages/home/HomePage";
import { MainLayout } from "../layouts/MainLayout/MainLayout";

export const router = createBrowserRouter([
    {
        path: "/",
        element: <MainLayout/>,
        children: [
            {
                index: true,
                element: <HomePage/>,
            },
            {
                path: "/openshift"
            },
            {
                path: "/closeshift"
            },
            {
                path: "/shifthistory"
            },
        ]
    },
])