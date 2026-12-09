# PaySplit — Design Decisions

## 1. Design System

### Visual reference
The PaySplit design pack is the primary visual reference for the
mobile application's interface.

### Colour direction
The design uses a bright blue accent alongside black, white and
neutral surfaces.

The initial colour values in `src/constants/theme.ts` are
provisional approximations and must be checked against the
Figma source before final visual sign-off.

### Design tokens
The application centralizes:
- Brand and status colours
- Background and surface colours
- Text colours
- Spacing
- Border radii
- Typography sizes and weights

### Why centralize design tokens?
Centralization provides visual consistency, simplifies global
design changes and reduces duplicated styling values.

## 2. Responsive UI
Layouts will use React Native layout primitives and flexible
dimensions to support different mobile screen sizes.

## 3. Accessibility
Interactive elements should have accessible labels, sufficient
contrast and comfortable touch targets.
