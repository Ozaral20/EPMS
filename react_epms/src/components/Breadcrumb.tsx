// // ============================================
// // 📁 src/components/Breadcrumb.tsx
// // ============================================
// import React, { useState, useCallback } from "react";
// import { Link } from "react-router-dom";
// import { ChevronRight, Home, MoreHorizontal, Copy, Check } from "lucide-react";
// import { useBreadcrumb, type BreadcrumbItem } from "../hooks/useBreadcrumb";

// // ============================================
// // Types
// // ============================================
// interface BreadcrumbProps {
//   maxItems?: number;
//   showCopyButton?: boolean;
//   showTooltips?: boolean;
//   className?: string;
//   variant?: "default" | "minimal" | "colored";
// }

// // ============================================
// // Breadcrumb Item Component
// // ============================================
// const BreadcrumbLink: React.FC<{
//   item: BreadcrumbItem;
//   showTooltip: boolean;
// }> = ({ item, showTooltip }) => {
//   const Icon = item.icon;

//   if (!item.isClickable || !item.path) {
//     return (
//       <span
//         className="flex items-center gap-1.5 font-semibold text-gray-900 max-w-[200px] truncate"
//         title={showTooltip ? item.label : undefined}
//       >
//         <Icon className="w-4 h-4 text-blue-600 flex-shrink-0" />
//         <span className="truncate">{item.label}</span>
//       </span>
//     );
//   }

//   return (
//     <Link
//       to={item.path}
//       className="flex items-center gap-1.5 text-gray-500 hover:text-blue-600 transition-colors duration-200 group max-w-[180px]"
//       title={showTooltip ? `Go to ${item.label}` : undefined}
//     >
//       <Icon className="w-4 h-4 text-gray-400 group-hover:text-blue-500 transition-colors flex-shrink-0" />
//       <span className="truncate group-hover:underline decoration-blue-300 underline-offset-2">
//         {item.label}
//       </span>
//     </Link>
//   );
// };

// // ============================================
// // Collapsed Breadcrumb
// // ============================================
// const CollapsedBreadcrumb: React.FC<{
//   collapsedItems: BreadcrumbItem[];
// }> = ({ collapsedItems }) => {
//   const [isOpen, setIsOpen] = useState(false);

//   return (
//     <div className="relative">
//       <button
//         onClick={() => setIsOpen(!isOpen)}
//         className="flex items-center gap-1 text-gray-400 hover:text-gray-600 transition-colors p-1 rounded hover:bg-gray-100"
//         title="Show more"
//       >
//         <MoreHorizontal className="w-4 h-4" />
//       </button>

//       {isOpen && (
//         <>
//           <div
//             className="fixed inset-0 z-40"
//             onClick={() => setIsOpen(false)}
//           />
//           <div className="absolute left-0 top-full mt-1 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50 min-w-[180px] animate-fadeIn">
//             {collapsedItems.map((item, index) => {
//               const CollapsedIcon = item.icon;
//               return (
//                 <Link
//                   key={index}
//                   to={item.path || "#"}
//                   onClick={() => setIsOpen(false)}
//                   className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
//                 >
//                   <CollapsedIcon className="w-4 h-4 text-gray-400" />
//                   <span className="truncate">{item.label}</span>
//                 </Link>
//               );
//             })}
//           </div>
//         </>
//       )}
//     </div>
//   );
// };

// // ============================================
// // Copy Path Button
// // ============================================
// const CopyPathButton: React.FC<{ breadcrumbs: BreadcrumbItem[] }> = ({
//   breadcrumbs,
// }) => {
//   const [copied, setCopied] = useState(false);

//   const handleCopy = useCallback(() => {
//     const path = breadcrumbs.map((b) => b.label).join(" > ");
//     navigator.clipboard.writeText(path).then(() => {
//       setCopied(true);
//       setTimeout(() => setCopied(false), 2000);
//     });
//   }, [breadcrumbs]);

//   return (
//     <button
//       onClick={handleCopy}
//       className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-all"
//       title="Copy breadcrumb path"
//     >
//       {copied ? (
//         <Check className="w-3.5 h-3.5 text-green-500" />
//       ) : (
//         <Copy className="w-3.5 h-3.5" />
//       )}
//     </button>
//   );
// };

// // ============================================
// // Main Breadcrumb Component
// // ============================================
// export const Breadcrumb: React.FC<BreadcrumbProps> = ({
//   maxItems = 6,
//   showCopyButton = true,
//   showTooltips = true,
//   className = "",
//   variant = "default",
// }) => {
//   const { breadcrumbs, isHomePage } = useBreadcrumb();

//   if (isHomePage) return null;

//   let visibleItems = breadcrumbs;
//   let collapsedItems: BreadcrumbItem[] = [];

//   if (breadcrumbs.length > maxItems) {
//     const firstItem = breadcrumbs[0];
//     const lastItems = breadcrumbs.slice(-(maxItems - 2));
//     collapsedItems = breadcrumbs.slice(1, -(maxItems - 2));
//     visibleItems = [firstItem, ...lastItems];
//   }

//   // ✅ FIXED: Store breadcrumbs[1] in variable for safe access
//   const parentModule = breadcrumbs.length >= 3 ? breadcrumbs[1] : null;
//   const ParentIcon = parentModule?.icon || null;

//   const variantStyles = {
//     default: "bg-white border-b border-gray-200",
//     minimal: "bg-transparent",
//     colored:
//       "bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-blue-100",
//   };

//   return (
//     <nav
//       aria-label="Breadcrumb"
//       className={`px-6 py-2.5 ${variantStyles[variant]} ${className}`}
//     >
//       <div className="flex items-center justify-between">
//         <ol className="flex items-center gap-1.5 text-sm flex-wrap">
//           {visibleItems.map((item, index) => {
//             const isLast = index === visibleItems.length - 1;
//             const showCollapse = index === 1 && collapsedItems.length > 0;

//             return (
//               <li
//                 key={`${item.label}-${index}`}
//                 className="flex items-center gap-1.5"
//               >
//                 {index > 0 && !showCollapse && (
//                   <ChevronRight className="w-4 h-4 text-gray-300 flex-shrink-0" />
//                 )}

//                 {showCollapse && (
//                   <>
//                     <ChevronRight className="w-4 h-4 text-gray-300 flex-shrink-0" />
//                     <CollapsedBreadcrumb collapsedItems={collapsedItems} />
//                     <ChevronRight className="w-4 h-4 text-gray-300 flex-shrink-0" />
//                   </>
//                 )}

//                 <BreadcrumbLink item={item} showTooltip={showTooltips} />
//               </li>
//             );
//           })}
//         </ol>

//         {showCopyButton && breadcrumbs.length > 1 && (
//           <CopyPathButton breadcrumbs={breadcrumbs} />
//         )}
//       </div>

//       {/* ✅ FIXED: Safe rendering with variable */}
//       {parentModule && ParentIcon && (
//         <div className="mt-1">
//           <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700 border border-blue-200">
//             <ParentIcon className="w-3 h-3" />
//             {parentModule.label}
//           </span>
//         </div>
//       )}
//     </nav>
//   );
// };

// // ============================================
// // Minimal Variant
// // ============================================
// export const MinimalBreadcrumb: React.FC = () => {
//   const { breadcrumbs, isHomePage } = useBreadcrumb();

//   if (isHomePage || breadcrumbs.length <= 1) return null;

//   const lastItem = breadcrumbs[breadcrumbs.length - 1];
//   const parentItem =
//     breadcrumbs.length >= 2 ? breadcrumbs[breadcrumbs.length - 2] : null;

//   return (
//     <div className="flex items-center gap-2 text-sm text-gray-500">
//       {parentItem && parentItem.isClickable && parentItem.path && (
//         <Link
//           to={parentItem.path}
//           className="hover:text-blue-600 transition-colors"
//         >
//           ← {parentItem.label}
//         </Link>
//       )}
//       <span className="text-gray-300">/</span>
//       <span className="text-gray-900 font-medium">{lastItem.label}</span>
//     </div>
//   );
// };

// export default Breadcrumb;

// ============================================
// 📁 src/components/Breadcrumb.tsx
// ============================================
import React, { useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Home, MoreHorizontal, Copy, Check } from "lucide-react";
import { useBreadcrumb, type BreadcrumbItem } from "../hooks/useBreadcrumb";

// ============================================
// Types
// ============================================
interface BreadcrumbProps {
  maxItems?: number;
  showCopyButton?: boolean;
  showTooltips?: boolean;
  className?: string;
  variant?: "default" | "minimal" | "colored";
}

// ============================================
// Breadcrumb Item Component
// ============================================
const BreadcrumbLink: React.FC<{
  item: BreadcrumbItem;
  showTooltip: boolean;
}> = ({ item, showTooltip }) => {
  const Icon = item.icon;

  if (!item.isClickable || !item.path) {
    return (
      <span
        className="flex items-center gap-1.5 font-semibold text-gray-900 max-w-[200px] truncate"
        title={showTooltip ? item.label : undefined}
      >
        <Icon className="w-4 h-4 text-blue-600 flex-shrink-0" />
        <span className="truncate">{item.label}</span>
      </span>
    );
  }

  return (
    <Link
      to={item.path}
      className="flex items-center gap-1.5 text-gray-500 hover:text-blue-600 transition-colors duration-200 group max-w-[180px]"
      title={showTooltip ? `Go to ${item.label}` : undefined}
    >
      <Icon className="w-4 h-4 text-gray-400 group-hover:text-blue-500 transition-colors flex-shrink-0" />
      <span className="truncate group-hover:underline decoration-blue-300 underline-offset-2">
        {item.label}
      </span>
    </Link>
  );
};

// ============================================
// Collapsed Breadcrumb
// ============================================
const CollapsedBreadcrumb: React.FC<{
  collapsedItems: BreadcrumbItem[];
}> = ({ collapsedItems }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1 text-gray-400 hover:text-gray-600 transition-colors p-1 rounded hover:bg-gray-100"
        title="Show more"
      >
        <MoreHorizontal className="w-4 h-4" />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute left-0 top-full mt-1 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50 min-w-[180px] animate-fadeIn">
            {collapsedItems.map((item, index) => {
              const CollapsedIcon = item.icon;
              return (
                <Link
                  key={index}
                  to={item.path || "#"}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <CollapsedIcon className="w-4 h-4 text-gray-400" />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

// ============================================
// Copy Path Button
// ============================================
const CopyPathButton: React.FC<{ breadcrumbs: BreadcrumbItem[] }> = ({
  breadcrumbs,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(() => {
    const path = breadcrumbs.map((b) => b.label).join(" > ");
    navigator.clipboard.writeText(path).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [breadcrumbs]);

  return (
    <button
      onClick={handleCopy}
      className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-all"
      title="Copy breadcrumb path"
    >
      {copied ? (
        <Check className="w-3.5 h-3.5 text-green-500" />
      ) : (
        <Copy className="w-3.5 h-3.5" />
      )}
    </button>
  );
};

// ============================================
// Main Breadcrumb Component
// ============================================
export const Breadcrumb: React.FC<BreadcrumbProps> = ({
  maxItems = 6,
  showCopyButton = true,
  showTooltips = true,
  className = "",
  variant = "default",
}) => {
  const { breadcrumbs, isHomePage } = useBreadcrumb();

  if (isHomePage) return null;

  let visibleItems = breadcrumbs;
  let collapsedItems: BreadcrumbItem[] = [];

  if (breadcrumbs.length > maxItems) {
    const firstItem = breadcrumbs[0];
    const lastItems = breadcrumbs.slice(-(maxItems - 2));
    collapsedItems = breadcrumbs.slice(1, -(maxItems - 2));
    visibleItems = [firstItem, ...lastItems];
  }

  const parentModule = breadcrumbs.length >= 3 ? breadcrumbs[1] : null;
  const ParentIcon = parentModule?.icon || null;

  const variantStyles = {
    default: "bg-white border-b border-gray-200",
    minimal: "bg-transparent",
    colored:
      "bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-blue-100",
  };

  return (
    <nav
      aria-label="Breadcrumb"
      className={`px-6 py-2.5 ${variantStyles[variant]} ${className}`}
    >
      <div className="flex items-center justify-between">
        <ol className="flex items-center gap-1.5 text-sm flex-wrap">
          {visibleItems.map((item, index) => {
            const isLast = index === visibleItems.length - 1;
            const showCollapse = index === 1 && collapsedItems.length > 0;

            return (
              <li
                key={`${item.label}-${index}`}
                className="flex items-center gap-1.5"
              >
                {index > 0 && !showCollapse && (
                  <ChevronRight className="w-4 h-4 text-gray-300 flex-shrink-0" />
                )}

                {showCollapse && (
                  <>
                    <ChevronRight className="w-4 h-4 text-gray-300 flex-shrink-0" />
                    <CollapsedBreadcrumb collapsedItems={collapsedItems} />
                    <ChevronRight className="w-4 h-4 text-gray-300 flex-shrink-0" />
                  </>
                )}

                <BreadcrumbLink item={item} showTooltip={showTooltips} />
              </li>
            );
          })}
        </ol>

        {showCopyButton && breadcrumbs.length > 1 && (
          <CopyPathButton breadcrumbs={breadcrumbs} />
        )}
      </div>

      {parentModule && ParentIcon && (
        <div className="mt-1">
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700 border border-blue-200">
            <ParentIcon className="w-3 h-3" />
            {parentModule.label}
          </span>
        </div>
      )}
    </nav>
  );
};

// ============================================
// ✅✅✅ Minimal Variant - HEADER VERSION (Dark Background)
// ============================================
export const MinimalBreadcrumb: React.FC = () => {
  const { breadcrumbs, isHomePage } = useBreadcrumb();

  // Dashboard မှာ ဘာမှမပြပါ
  if (isHomePage || breadcrumbs.length <= 1) return null;

  const lastItem = breadcrumbs[breadcrumbs.length - 1];
  const LastIcon = lastItem.icon;

  // Parent = နောက်ဆုံးမတိုင်ခင် တစ်ခု (Home မဟုတ်ရင်)
  const parentItem =
    breadcrumbs.length >= 3 ? breadcrumbs[breadcrumbs.length - 2] : null;

  return (
    <div className="flex items-center gap-1.5 text-sm px-4 py-1.5">
      {/* Home Icon Link */}
      <Link
        to="/dashboard"
        className="text-white/50 hover:text-white transition-colors p-0.5"
        title="Go to Dashboard"
      >
        <Home className="w-3.5 h-3.5" />
      </Link>

      {/* Parent Item (clickable) */}
      {parentItem && parentItem.isClickable && parentItem.path && (
        <>
          <ChevronRight className="w-3.5 h-3.5 text-white/30 flex-shrink-0" />
          <Link
            to={parentItem.path}
            className="text-white/60 hover:text-white transition-colors truncate max-w-[150px]"
            title={parentItem.label}
          >
            {parentItem.label}
          </Link>
        </>
      )}

      {/* Separator + Current Page */}
      {parentItem && (
        <ChevronRight className="w-3.5 h-3.5 text-white/30 flex-shrink-0" />
      )}

      {/* Current Page (bold, white) */}
      <span className="text-white font-semibold flex items-center gap-1 truncate max-w-[200px]">
        <LastIcon className="w-3.5 h-3.5 text-white/80 flex-shrink-0" />
        <span className="truncate">{lastItem.label}</span>
      </span>
    </div>
  );
};

export default Breadcrumb;
