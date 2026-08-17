import type { FC } from 'react';

interface PaginationProps {
  page: number;
  totalCount: number;
  perPage: number;
  disabled?: boolean;
  onPageChange: (page: number) => void;
}

const Pagination: FC<PaginationProps> = ({
  page, totalCount, perPage, disabled = false, onPageChange,
}) => {
  const totalPages = Math.max(1, Math.ceil(totalCount / perPage));

  return (
    <div className="pagination">
      <button
        type="button"
        disabled={disabled || page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Prev
      </button>
      <span>{`${page} / ${totalPages}`}</span>
      <button
        type="button"
        disabled={disabled || page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </button>
    </div>
  );
};

export default Pagination;
