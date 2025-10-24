# Treasury Solutions Application - Frontend Implementation Plan

## Project Overview

A React 19 + Vite + Shadcn + Tailwind v4 application for analyzing business bank statements and recommending treasury solutions.

## Tech Stack Confirmation

- **Framework**: React 19.1.0 + Vite 7.0.4
- **UI Library**: Shadcn UI with Radix UI components
- **Styling**: Tailwind CSS v4.1.11
- **State Management**: TanStack React Query v5 + React hooks
- **Forms**: React Hook Form with Zod validation
- **Testing**: Vitest + React Testing Library
- **API**: Axios for HTTP requests
- **Routing**: React Router DOM v7

## Page-by-Page Implementation Plan

### 1. Layout & Navigation Structure

**Components to Create:**

- `src/components/layout/AppLayout.tsx` - Main app wrapper
- `src/components/layout/Header.tsx` - Top navigation with step indicator
- `src/components/layout/Sidebar.tsx` - Optional navigation sidebar
- `src/components/common/StepIndicator.tsx` - Progress stepper component

**Types:**

- `src/types/navigation.ts` - Navigation states and step definitions

### 2. Landing/Upload Page (`src/pages/UploadPage.tsx`)

**Purpose:** Entry point for statement upload and bank connection

**Components:**

- `src/components/upload/FileUploader.tsx` - Drag & drop upload zone
- `src/components/upload/BankConnectionModal.tsx` - Connect to bank modal
- `src/components/upload/UploadProgress.tsx` - Upload progress indicator

**Utils:**

- `src/utils/fileValidation.ts` - File type/size validation
- `src/utils/uploadHelpers.ts` - Upload processing helpers

**API Endpoints:**

- `POST /api/statements/upload` - File upload
- `POST /api/statements/connect-bank` - Bank connection

**Types:**

- `src/types/upload.ts` - Upload states, file metadata, bank connection

### 3. Analysis/Processing Page (`src/pages/AnalysisPage.tsx`)

**Purpose:** Display processing status and parsed data preview

**Components:**

- `src/components/analysis/ProcessingLoader.tsx` - Animated parsing progress
- `src/components/analysis/TransactionTable.tsx` - Preview of parsed transactions
- `src/components/analysis/CategoryChart.tsx` - Transaction categorization visualization

**Utils:**

- `src/utils/transactionHelpers.ts` - Transaction data formatting
- `src/utils/chartHelpers.ts` - Chart data processing

**API Endpoints:**

- `GET /api/statements/:id/status` - Processing status
- `GET /api/statements/:id/preview` - Parsed data preview

**Types:**

- `src/types/analysis.ts` - Processing states, transaction data, categories

### 4. Dashboard Overview (`src/pages/DashboardPage.tsx`)

**Purpose:** Main analytics dashboard with key metrics

**Components:**

- `src/components/dashboard/MetricsCards.tsx` - Key financial metrics cards
- `src/components/dashboard/CashFlowChart.tsx` - Inflow/outflow visualization
- `src/components/dashboard/LiquidityHeatmap.tsx` - Balance trends heatmap
- `src/components/dashboard/CategoryBreakdown.tsx` - Spending category analysis
- `src/components/dashboard/DateRangeSelector.tsx` - Date filtering

**Utils:**

- `src/utils/metricsCalculations.ts` - Financial metrics calculations
- `src/utils/chartDataProcessors.ts` - Chart data transformation

**API Endpoints:**

- `GET /api/analytics/:clientId/overview` - Dashboard metrics
- `GET /api/analytics/:clientId/transactions` - Filtered transaction data

**Types:**

- `src/types/dashboard.ts` - Metrics, chart data, filter states

### 5. Recommendations Page (`src/pages/RecommendationsPage.tsx`)

**Purpose:** Display treasury product recommendations with rationale

**Components:**

- `src/components/recommendations/ProductCard.tsx` - Individual product recommendation
- `src/components/recommendations/RecommendationsList.tsx` - List container
- `src/components/recommendations/BenefitCalculator.tsx` - Financial benefit visualization
- `src/components/recommendations/RationaleModal.tsx` - Detailed reasoning popup

**Utils:**

- `src/utils/benefitCalculations.ts` - ROI and benefit calculations
- `src/utils/recommendationFilters.ts` - Sorting and filtering logic

**API Endpoints:**

- `GET /api/recommendations/:clientId` - Generated recommendations
- `GET /api/products/catalog` - Available treasury products
- `POST /api/recommendations/:id/accept` - Accept recommendation

**Types:**

- `src/types/recommendations.ts` - Products, recommendations, benefits

### 6. Review/Summary Page (`src/pages/ReviewPage.tsx`)

**Purpose:** Final review and report generation

**Components:**

- `src/components/review/SummaryCards.tsx` - Key findings summary
- `src/components/review/RecommendationSummary.tsx` - Accepted recommendations
- `src/components/review/ReportExporter.tsx` - PDF/HTML report generation
- `src/components/review/ClientShareModal.tsx` - Share with client options

**Utils:**

- `src/utils/reportGeneration.ts` - Report formatting and export
- `src/utils/emailHelpers.ts` - Client sharing functionality

**API Endpoints:**

- `POST /api/reports/generate` - Generate report
- `POST /api/reports/share` - Share with client

**Types:**

- `src/types/reports.ts` - Report formats, sharing options

### 7. Admin/Configuration Page (`src/pages/AdminPage.tsx`)

**Purpose:** Administrative controls and configuration (Medium priority)

**Components:**

- `src/components/admin/ThresholdSettings.tsx` - Configurable thresholds
- `src/components/admin/ProductCatalogManager.tsx` - Manage products
- `src/components/admin/AuditLog.tsx` - Activity logging
- `src/components/admin/UserManagement.tsx` - Role management

**Utils:**

- `src/utils/adminHelpers.ts` - Admin-specific operations

**API Endpoints:**

- `GET /api/admin/config` - Get configuration
- `PUT /api/admin/config` - Update settings
- `GET /api/admin/audit` - Audit logs

### 8. Common Components & Utilities

**Error Handling:**

- `src/components/common/ErrorBoundary.tsx` - React error boundary
- `src/components/common/ErrorMessage.tsx` - Reusable error display
- `src/components/common/RetryButton.tsx` - Retry failed operations

**Loading States:**

- `src/components/common/LoadingSpinner.tsx` - Generic loader
- `src/components/common/SkeletonCard.tsx` - Content placeholder

**Shared Utils:**

- `src/utils/formatting.ts` - Currency, date, number formatting
- `src/utils/validation.ts` - Form and data validation schemas
- `src/utils/constants.ts` - App-wide constants
- `src/utils/api.ts` - API client configuration

**Shared Types:**

- `src/types/common.ts` - Base types, API response formats
- `src/types/user.ts` - User and authentication types

## Testing Strategy

### Test Structure

```
src/
  __tests__/
    components/
    pages/
    utils/
    services/
  setupTests.ts
  test-utils.tsx
```

### Testing Tools Configuration

- **Test Runner**: Vitest (already configured)
- **Testing Library**: React Testing Library 16.1.0
- **User Interactions**: @testing-library/user-event
- **Mocking**: MSW (Mock Service Worker) - to be added
- **Coverage**: @vitest/coverage-v8

### Unit & Component Testing Strategy

#### 1. Component Tests

**File Pattern**: `ComponentName.test.tsx`

**Critical Components to Test:**

- `FileUploader.test.tsx` - File validation, drag/drop, upload progress
- `TransactionTable.test.tsx` - Data display, sorting, filtering
- `ProductCard.test.tsx` - Recommendation display, acceptance flow
- `MetricsCards.test.tsx` - Calculations, formatting, loading states

#### 2. Page Tests

**File Pattern**: `PageName.test.tsx`

**Page Tests Focus:**

- Navigation flow between steps
- API integration with loading/error states
- Form submission and validation
- Data persistence across page transitions

#### 3. Utility & Service Tests

**File Pattern**: `utilityName.test.ts`

**Key Areas:**

- `metricsCalculations.test.ts` - Financial calculations accuracy
- `fileValidation.test.ts` - Upload validation rules
- `api.test.ts` - HTTP client error handling
- `formatting.test.ts` - Currency and date formatting

### Integration Testing

#### API Mocking with MSW

**Setup Files:**

- `src/mocks/handlers.ts` - API endpoint mocks
- `src/mocks/server.ts` - MSW server setup
- `src/mocks/data/mockStatements.ts` - Test statement data

**Mock Scenarios:**

- Successful statement upload and processing
- Parsing failures and error recovery
- Recommendation generation with various data sets
- Network failures and retry logic

### Test Utilities

#### Custom Test Utilities (`src/test-utils.tsx`)

```typescript
// Wrapper with providers (Router, Query Client, Theme)
export function renderWithProviders(component);

// Mock user with specific roles
export function createMockUser(role);

// Generate test transaction data
export function createMockTransactions(count, options);
```

### Key Test Cases

#### Form Validation Tests

- File type restrictions (PDF, CSV only)
- File size limits
- Required field validation
- Date range validation for analysis

#### State Transition Tests

- Upload → Processing → Analysis → Recommendations
- Error states and recovery flows
- Loading states and progress indicators

#### Error Handling Tests

- Network failures during upload
- Invalid file format handling
- API timeout scenarios
- Permission/authentication errors

#### Performance Tests

- Large file upload handling
- Chart rendering with extensive data
- Table virtualization with many transactions

### Test Organization

#### Test Setup (`src/setupTests.ts`)

```typescript
import '@testing-library/jest-dom';
import { server } from './mocks/server';

// MSW server setup
beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
```

#### Example Test Pattern

```typescript
describe('FileUploader', () => {
  it('validates file types correctly', async () => {
    // Arrange
    const mockFile = new File(['content'], 'test.txt', { type: 'text/plain' })

    // Act
    render(<FileUploader onUpload={mockFn} />)
    const input = screen.getByRole('file-upload')
    await userEvent.upload(input, mockFile)

    // Assert
    expect(screen.getByText(/invalid file type/i)).toBeInTheDocument()
  })
})
```

### Coverage Targets

- **Components**: 90% coverage minimum
- **Utilities**: 95% coverage minimum
- **Critical Paths**: 100% coverage (upload, recommendations, calculations)

### CI/CD Integration

```bash
# Package.json scripts (already configured)
npm run test:ci      # Run all tests
npm run test:coverage # Generate coverage report
```

## Implementation Priority

### Phase 1 (High Priority)

1. Layout structure and routing
2. Upload page with file handling
3. Analysis page with processing states
4. Dashboard with basic metrics

### Phase 2 (High Priority)

5. Recommendations page with product cards
6. Review/summary page
7. Error handling and loading states
8. Core API integrations

### Phase 3 (Medium Priority)

9. Admin configuration page
10. Advanced visualizations
11. Report export functionality
12. Client sharing features

### Phase 4 (Polish & Optimization)

13. Performance optimizations
14. Accessibility improvements
15. Mobile responsiveness
16. Advanced error recovery

## Development Guidelines

1. **Component Structure**: Use functional components with hooks
2. **State Management**: React Query for server state, useState/useReducer for local state
3. **Styling**: Tailwind utility classes with Shadcn component variants
4. **TypeScript**: Strict typing with Zod schemas for validation
5. **Testing**: Write tests alongside components, TDD approach for utilities
6. **Performance**: Use React.memo() for expensive renders, lazy loading for large components

## Success Criteria

- Upload to recommendations workflow < 60 seconds
- 90%+ test coverage on critical components
- Mobile-responsive design (768px+)
- WCAG 2.1 AA accessibility compliance
- Error handling for all API failure scenarios
