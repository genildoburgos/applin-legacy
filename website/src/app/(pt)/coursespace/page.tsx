"use client";

import { CssBaseline, ThemeProvider } from "@mui/material";
import { HomeFeature, HomeHero, HomeNewsLetter, HomeOurMentors, HomePopularCourse, HomeTestimonial } from "@/components/home";
import { MainLayout } from "@/components/layout";
import theme from "@/config/theme";

export default function CourseSpacePage() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <MainLayout>
        <HomeHero />
        <HomePopularCourse />
        <HomeFeature />
        <HomeTestimonial />
        <HomeOurMentors />
        <HomeNewsLetter />
      </MainLayout>
    </ThemeProvider>
  );
}
