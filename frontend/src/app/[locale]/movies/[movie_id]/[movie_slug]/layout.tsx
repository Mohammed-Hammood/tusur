import { QueryClient, HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { fetchMovie } from "@/components/movies";
import { Endpoints } from "@/shared/constants";
import type { Metadata } from "next";


type Props = {
    children: React.ReactNode
    params: Promise<{
        movie_id: string;
        movie_slug: string;
    }>
}

/** Title "The Matrix (1999)", its summary and cover: shared links show the movie, not only the site. */
export async function generateMetadata(props: Props): Promise<Metadata> {
    const { movie_id } = await props.params;
    try {
        const { movie } = await fetchMovie({ queryKey: [Endpoints.movie_detail({ movie_id })] } as Parameters<typeof fetchMovie>[0]);
        const description = (movie.description || movie.summary || "").slice(0, 160);
        const image = movie.large_cover_image || movie.medium_cover_image;
        return {
            title: movie.title_long || movie.title,
            description,
            openGraph: { type: "video.movie", title: movie.title_long || movie.title, description, images: image ? [image] : undefined },
            twitter: { title: movie.title_long || movie.title, description, images: image ? [image] : undefined },
        };
    } catch {
        // the API is unreachable: the site title and description of the root layout are used
        return {};
    }
}

export default async function MovieLayout(props: Props) {
    const params = await props.params;

    const {
        movie_id
    } = params;

    const {
        children
    } = props;

    const url = Endpoints.movie_detail({ movie_id });

    const queryClient = new QueryClient()

    await queryClient.prefetchQuery({
        queryKey: [url],
        queryFn: fetchMovie
    })


    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
            {children}
        </HydrationBoundary>
    );
}