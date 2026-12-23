import containerQueries from '@tailwindcss/container-queries';
import forms from '@tailwindcss/forms';

export default {
    darkMode: "class",
    content: [
        "./index.html",
        "./app.js",
        "./src/**/*.mjs",
        "./scripts/**/*.mjs"
    ],
    theme: {
        extend: {
            colors: {
                "brand-pink": "#d9b8b0",
                "brand-sage": "#a8b5a2",
                "brand-beige": "#dccfc0",
                "brand-deep": "#4a342e",
                "brand-green": "#075e54",
                "brand-green-dark": "#054a42",
                "primary-fixed-dim": "#c9c6c1",
                "surface-variant": "#dccfc0",
                "on-primary-fixed-variant": "#484743",
                "secondary": "#725852",
                "tertiary-fixed": "#d9e6d2",
                "on-secondary-fixed-variant": "#59413b",
                "tertiary": "#566252",
                "on-surface-variant": "#484740",
                "on-error-container": "#93000a",
                "on-secondary-container": "#2a1611",
                "surface-bright": "#f7f3ee",
                "background": "#f7f3ee",
                "surface-container-lowest": "#ffffff",
                "surface": "#f7f3ee",
                "on-primary-container": "#5c463f",
                "outline": "#79776f",
                "on-tertiary-fixed": "#141e12",
                "on-error": "#ffffff",
                "surface-dim": "#dccfc0",
                "secondary-container": "#d9b8b0",
                "error": "#ba1a1a",
                "on-tertiary-container": "#667262",
                "surface-container-low": "#f1eae2",
                "on-primary": "#ffffff",
                "outline-variant": "#c9c6bd",
                "surface-tint": "#605e5a",
                "surface-container": "#eae0d5",
                "on-background": "#2a1611",
                "surface-container-highest": "#dccfc0",
                "on-surface": "#2a1611",
                "on-secondary-fixed": "#291712",
                "on-tertiary": "#ffffff",
                "primary": "#2a1611",
                "error-container": "#ffdad6",
                "inverse-surface": "#422b25",
                "tertiary-fixed-dim": "#bdcab7",
                "inverse-on-surface": "#ffede9",
                "surface-container-high": "#e3d6c8",
                "secondary-fixed": "#fedbd2",
                "on-secondary": "#ffffff",
                "primary-container": "#f1eae2",
                "on-primary-fixed": "#1c1c19",
                "inverse-primary": "#c9c6c1",
                "on-tertiary-fixed-variant": "#3e4a3b",
                "tertiary-container": "#ebf8e3",
                "primary-fixed": "#e6e2dd",
                "secondary-fixed-dim": "#e1bfb7"
            },
            borderRadius: {
                DEFAULT: "0.25rem",
                lg: "0.5rem",
                xl: "0.75rem",
                full: "9999px"
            },
            spacing: {
                xl: "80px",
                lg: "48px",
                base: "8px",
                xs: "4px",
                "container-max": "1200px",
                md: "24px",
                sm: "12px",
                gutter: "24px"
            },
            fontFamily: {
                "body-md": ["Inter", "Inter Fallback", "sans-serif"],
                "headline-sm": ["Playfair Display", "Playfair Display Fallback", "serif"],
                "display-lg": ["Playfair Display", "Playfair Display Fallback", "serif"],
                "headline-md": ["Playfair Display", "Playfair Display Fallback", "serif"],
                "label-md": ["Inter", "Inter Fallback", "sans-serif"],
                caption: ["Inter", "Inter Fallback", "sans-serif"],
                "display-lg-mobile": ["Playfair Display", "Playfair Display Fallback", "serif"],
                "body-lg": ["Inter", "Inter Fallback", "sans-serif"]
            },
            fontSize: {
                "body-md": ["16px", { lineHeight: "1.6", fontWeight: "400" }],
                "headline-sm": ["24px", { lineHeight: "1.4", fontWeight: "600" }],
                "display-lg": ["48px", { lineHeight: "1.1", letterSpacing: "-0.02em", fontWeight: "700" }],
                "headline-md": ["32px", { lineHeight: "1.3", fontWeight: "600" }],
                "label-md": ["14px", { lineHeight: "1.2", letterSpacing: "0.05em", fontWeight: "500" }],
                caption: ["12px", { lineHeight: "1.4", fontWeight: "400" }],
                "display-lg-mobile": ["36px", { lineHeight: "1.2", fontWeight: "700" }],
                "body-lg": ["18px", { lineHeight: "1.6", letterSpacing: "0.01em", fontWeight: "400" }]
            }
        }
    },
    plugins: [
        forms,
        containerQueries
    ]
};
