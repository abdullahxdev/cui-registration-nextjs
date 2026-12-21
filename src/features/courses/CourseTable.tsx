import Link from 'next/link';
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { seatsLeft, type Course } from './api';
import { DEPARTMENT_NAMES } from './constants';
import SeatsBadge from './SeatsBadge';

export default function CourseTable({ courses }: { courses: Course[] }) {
  return (
    <Table>
      <TableCaption>{courses.length} {courses.length === 1 ? 'course' : 'courses'} offered</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead scope="col">Code</TableHead>
          <TableHead scope="col">Title</TableHead>
          <TableHead scope="col">Department</TableHead>
          <TableHead scope="col" className="text-right">Credits</TableHead>
          <TableHead scope="col">Instructor</TableHead>
          <TableHead scope="col">Seats</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {courses.map(c => (
          <TableRow key={c.code}>
            <TableCell className="font-mono font-medium">
              <Link href={`/courses/${c.code}`} className="underline-offset-4 hover:underline">{c.code}</Link>
            </TableCell>
            <TableCell>{c.title}</TableCell>
            <TableCell>{DEPARTMENT_NAMES[c.department]}</TableCell>
            <TableCell className="text-right">{c.creditHours}</TableCell>
            <TableCell>{c.instructor}</TableCell>
            <TableCell><SeatsBadge left={seatsLeft(c)} capacity={c.capacity} /></TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
