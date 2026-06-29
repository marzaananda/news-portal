import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

export default function CategoryTable({ categories }) {
    return (
        <Card>

            <CardHeader>
                <CardTitle>Category List</CardTitle>
            </CardHeader>

            <CardContent>

                <Table>

                    <TableHeader>

                        <TableRow>

                            <TableHead>Name</TableHead>

                            <TableHead>Slug</TableHead>

                            <TableHead className="text-right">
                                Articles
                            </TableHead>

                        </TableRow>

                    </TableHeader>

                    <TableBody>

                        {categories.map((category) => (

                            <TableRow key={category.id}>

                                <TableCell>
                                    {category.name}
                                </TableCell>

                                <TableCell>
                                    {category.slug}
                                </TableCell>

                                <TableCell className="text-right">
                                    {category._count.articles}
                                </TableCell>

                            </TableRow>

                        ))}

                    </TableBody>

                </Table>

            </CardContent>

        </Card>
    );
}