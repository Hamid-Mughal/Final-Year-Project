import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, MoreHorizontal } from 'lucide-react'
import React from 'react'
import { Button } from '../ui/button'

const Pagination = ({ currentPage, updateQuery, totalValues, itemsPerPage }) => {

    const totalPages = Math.ceil(totalValues / itemsPerPage);
    const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

    const getVisiblePages = () => {
        const visible = [];

        if (totalPages <= 5) return pageNumbers;

        if (currentPage <= 3) {
            visible.push(1, 2, 3, 4, "...", totalPages);
        } else if (currentPage >= totalPages - 2) {
            visible.push(1, "...", totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
        } else {
            visible.push(1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPages);
        }

        return visible;
    };


    return (
        <div className="flex flex-col items-center my-10 space-y-2">
            {/* Page Summary */}
            <div className="text-gray-600">
                Page {currentPage} of {totalPages}
            </div>

            {/* Pagination Controls */}
            <div className="flex items-center gap-1">
                {/* First */}
                <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => updateQuery("page", 1)}
                    disabled={currentPage === 1}
                >
                    <ChevronsLeft className="w-4 h-4" />
                </Button>

                {/* Previous */}
                <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => updateQuery("page", currentPage - 1)}
                    disabled={currentPage === 1}
                >
                    <ChevronLeft className="w-4 h-4" />
                </Button>

                {/* Numbered Pages */}
                {getVisiblePages().map((page, index) =>
                    page === "..." ? (
                        <span key={`ellipsis-${index}`} className="px-2 text-gray-400 text-sm">
                            <MoreHorizontal className="w-4 h-4" />
                        </span>
                    ) : (
                        <Button
                            key={`page-${page}`}
                            size="sm"
                            variant={currentPage === page ? "default" : "outline"}
                            onClick={() => updateQuery("page", page)}
                        >
                            {page}
                        </Button>
                    )
                )}

                {/* Next */}
                <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => updateQuery("page", currentPage + 1)}
                    disabled={currentPage === totalPages}
                >
                    <ChevronRight className="w-4 h-4" />
                </Button>

                {/* Last */}
                <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => updateQuery("page", totalPages)}
                    disabled={currentPage === totalPages}
                >
                    <ChevronsRight className="w-4 h-4" />
                </Button>
            </div>
        </div>)
}

export default Pagination