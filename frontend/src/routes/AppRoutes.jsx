import { Routes, Route, useParams, Navigate } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout.jsx';
import Home from '../pages/Home.jsx';
import { AboutUs, CarRental, Gallery, Policy, NotFound, HtmlSitemap } from '../pages/Static.jsx';
import { OdishaPackages, DomesticPackages, PackageDetails, SearchResults } from '../pages/Packages.jsx';
import { ContactUs, BookYourTrip } from '../pages/Forms.jsx';
import { BlogList, BlogDetail } from '../pages/Blogs.jsx';
import Admin from '../pages/Admin.jsx';
import QuotationPreview from '../pages/admin/QuotationPreview.tsx';
import VehicleDetails from '../pages/VehicleDetails.jsx';
import { getPackage } from '../data/packages.js';
import { cars } from '../data/vehicleFleet.js';

function SmartDirectPackageResolver() {
  const { slug } = useParams();
  const pkg = getPackage(slug);
  if (pkg) {
    const prefix = pkg.cat === 'odisha' ? '/odisha-tour-packages' : '/domestic-tour-packages';
    return <Navigate to={`${prefix}/${pkg.slug}`} replace />;
  }
  const car = (cars || []).find(c => c.slug === slug);
  if (car) {
    return <Navigate to={`/car-rental/${car.slug}`} replace />;
  }
  return <NotFound />;
}

function BlogLegacyRedirect() {
  const { slug } = useParams();
  return <Navigate to={slug ? `/blogs/${slug}` : '/blogs'} replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Admin Panel Routes (Dedicated Management Portal) */}
      <Route path="/admin" element={<Admin />} />
      <Route path="/admin/login" element={<Admin />} />
      <Route path="/admin/dashboard" element={<Navigate to="/admin" replace />} />
      <Route path="/admin/quotations" element={<Navigate to="/admin#quotations" replace />} />
      <Route path="/admin/quotation-preview/:id" element={<QuotationPreview />} />

      {/* Clean Public Proposal / Voucher Routes */}
      <Route path="/proposal/:id" element={<QuotationPreview />} />
      <Route path="/quote/:id" element={<QuotationPreview />} />
      <Route path="/quotation/view/:id" element={<QuotationPreview />} />

      {/* Public Facing Customer Routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about-us" element={<AboutUs />} />
        <Route path="/odisha-tour-packages" element={<OdishaPackages />} />
        <Route path="/odisha-tour-packages/:slug" element={<PackageDetails cat="odisha" />} />
        <Route path="/domestic-tour-packages" element={<DomesticPackages />} />
        <Route path="/domestic-tour-packages/:slug" element={<PackageDetails cat="domestic" />} />
        <Route path="/car-rental" element={<CarRental />} />
        <Route path="/car-rental/:slug" element={<VehicleDetails />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/blogs" element={<BlogList />} />
        <Route path="/blogs/:slug" element={<BlogDetail />} />
        <Route path="/contact-us" element={<ContactUs />} />
        <Route path="/book-your-trip" element={<BookYourTrip />} />
        <Route path="/search-results" element={<SearchResults />} />
        <Route path="/privacy-policy" element={<Policy k="privacy" />} />
        <Route path="/terms-and-conditions" element={<Policy k="terms" />} />
        <Route path="/cancellation-policy" element={<Policy k="cancel" />} />
        <Route path="/sitemap" element={<HtmlSitemap />} />
        <Route path="/sitemap.html" element={<HtmlSitemap />} />

        {/* Clean SEO Short-URL Aliases & Legacy Redirects */}
        <Route path="/packages" element={<Navigate to="/odisha-tour-packages" replace />} />
        <Route path="/packages/:slug" element={<SmartDirectPackageResolver />} />
        <Route path="/tours" element={<Navigate to="/odisha-tour-packages" replace />} />
        <Route path="/cars" element={<Navigate to="/car-rental" replace />} />
        <Route path="/cabs" element={<Navigate to="/car-rental" replace />} />
        <Route path="/blog" element={<Navigate to="/blogs" replace />} />
        <Route path="/blog/:slug" element={<BlogLegacyRedirect />} />
        <Route path="/about" element={<Navigate to="/about-us" replace />} />
        <Route path="/contact" element={<Navigate to="/contact-us" replace />} />
        <Route path="/book" element={<Navigate to="/book-your-trip" replace />} />
        <Route path="/search" element={<Navigate to="/search-results" replace />} />

        {/* Direct package / car slug catch-and-redirect */}
        <Route path="/:slug" element={<SmartDirectPackageResolver />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
