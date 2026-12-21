"use client";
import { useSession } from "@/components/shared/hooks";
import { AuthModalsProvider } from "@/components/shared/auth-modals";
import { Footer } from "@/components/shared/footer";
import { Header } from "@/components/shared/header";
import { Loader } from "@/components/shared/loaders";
import { ProgressBar } from "@/components/shared/progress-bar";
import { ScrollToTop } from "@/components/shared/scroll-to-top";
import { Sidebar } from "@/components/shared/sidebar";
import { VisitorEssentials } from "@/components/shared/VisitorEssentials";
import { AuthModal, LoginModal, LogoutModal } from "@/components/auth";
import { NotificationsModal, UnreadNotificationsCount } from "@/components/notifications";
import { ThemeVariables } from "./theme-variables";
import { NotificationsSync } from "./notifications-sync";
import { Suspense } from "react";

type Props = {
    children: React.ReactNode;
    /** The cookie held a token the API refused (see load-session.ts). */
    sessionRejected: boolean;
};

export const ClientComponents = ({ children, sessionRejected }: Props) => {
    // the user is already in the auth store (loaded on the server); this handles a refused or unchecked token
    useSession({ rejected: sessionRejected });

    return (
        <>
            <Suspense
                fallback={
                    <Loader
                        size={100}
                        position="fixed"
                        backgroundColor="black"
                        height="100%"
                    />
                }
            >
                <ThemeVariables />
                <ProgressBar />
                <AuthModalsProvider AuthModal={AuthModal} LoginModal={LoginModal} LogoutModal={LogoutModal}>
                    <Header />
                    <Sidebar NotificationsModal={NotificationsModal} UnreadNotificationsCount={UnreadNotificationsCount} />
                    {children}
                    <ScrollToTop />
                    <Footer />
                    <VisitorEssentials />
                    <NotificationsSync />
                </AuthModalsProvider>
            </Suspense>
        </>
    );
};
