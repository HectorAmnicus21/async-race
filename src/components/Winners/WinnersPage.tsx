import { useEffect, type FC } from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks/reduxHooks';
import { loadWinners, setSort, setWinnersPage, WINNERS_PER_PAGE } from '../../store/slices/winnersSlice';
import Pagination from '../shared/Pagination';
import type { SortField } from '../../types/car';

const WinnersPage: FC = () => {
  const dispatch = useAppDispatch();
  const {
    winners, totalCount, page, sort, order,
  } = useAppSelector((state) => state.winners);

  useEffect(() => {
    dispatch(loadWinners({ page, sort, order }));
  }, [dispatch, page, sort, order]);

  const handleSort = (field: SortField): void => {
    dispatch(setSort(field));
  };

  return (
    <section className="winners-page">
      <h1>Winners</h1>
      <table>
        <thead>
          <tr>
            <th>№</th>
            <th>Car</th>
            <th>Name</th>
            <th>
              <button type="button" onClick={() => handleSort('wins')}>Wins</button>
            </th>
            <th>
              <button type="button" onClick={() => handleSort('time')}>Best time (s)</button>
            </th>
          </tr>
        </thead>
        <tbody>
          {winners.map((winner, index) => (
            <tr key={winner.id}>
              <td>{(page - 1) * WINNERS_PER_PAGE + index + 1}</td>
              <td>
                <svg width="40" height="20" viewBox="0 0 40 20">
                  <rect x="2" y="5" width="36" height="10" rx="3" fill={winner.car.color} />
                </svg>
              </td>
              <td>{winner.car.name}</td>
              <td>{winner.wins}</td>
              <td>{winner.time.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pagination
        page={page}
        totalCount={totalCount}
        perPage={WINNERS_PER_PAGE}
        onPageChange={(newPage) => dispatch(setWinnersPage(newPage))}
      />
    </section>
  );
};

export default WinnersPage;
