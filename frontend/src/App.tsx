import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import { AppLayout } from '@/components/layout/AppLayout';
import { UploadPage } from '@/pages/UploadPage';
import { AnalysisPage } from '@/pages/AnalysisPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { RecommendationsPage } from '@/pages/RecommendationsPage';
import { ReviewPage } from '@/pages/ReviewPage';
import { AdminPage } from '@/pages/AdminPage';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: 1,
            refetchOnWindowFocus: false,
            staleTime: 5 * 60 * 1000 // 5 minutes
        }
    }
});

export const App = () => {
    return (
        <QueryClientProvider client={queryClient}>
            <ThemeProvider
                attribute='class'
                defaultTheme='system'
                enableSystem
                disableTransitionOnChange
            >
                <BrowserRouter>
                    <Routes>
                        <Route
                            path='/'
                            element={<AppLayout />}
                        >
                            <Route
                                index
                                element={<UploadPage />}
                            />
                            <Route
                                path='analysis'
                                element={<AnalysisPage />}
                            />
                            <Route
                                path='dashboard'
                                element={<DashboardPage />}
                            />
                            <Route
                                path='recommendations'
                                element={<RecommendationsPage />}
                            />
                            <Route
                                path='review'
                                element={<ReviewPage />}
                            />
                            <Route
                                path='admin'
                                element={<AdminPage />}
                            />
                        </Route>
                    </Routes>
                    <Toaster />
                </BrowserRouter>
            </ThemeProvider>
        </QueryClientProvider>
    );
};
