import { QueryClient, HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { fetchArticle } from "@/components/articles";
import { Endpoints } from "@/shared/constants";


type Props = {
    children: React.ReactNode
    params: Promise<{
        article_id: string
        article_slug: string
    }>
}

const ENTITIES: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": "\"", "&#39;": "'", "&nbsp;": " " };

/** Text of the article for the description: the tags of `content_html` (or the markdown signs of `content`) removed. */
const plainText = (value?: string): string =>
    (value ?? "")
        .replace(/<[^>]*>/g, " ")
        .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, entity => ENTITIES[entity])
        .replace(/[#*_`~|]+/g, " ")
        .replace(/\s+/g, " ")
        .trim();

export async function generateMetadata(props: Props) {
    const params = await props.params;
    try {
        const { article } = await fetchArticle(Endpoints.article(params.article_id));
        return {
            title: article.title,
            description: article.summary || plainText(article.content_html || article.content).slice(0, 160),
            openGraph: {
                images: article.image?.cdn ? [article.image.cdn] : [],
            },
        }
    }
    catch (error){
        console.log(`Error fetching meta data for article id: ${params.article_id}`)   
    }
}

export default async function ArticleLayout(props: Props) {
    const params = await props.params;

    const {
        children
    } = props;

    const url = Endpoints.article(params.article_id);
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: { staleTime: 6 * 1000, retry: 1 }
        }
    })
    try {
        await queryClient.prefetchQuery({
            queryKey: [url],
            queryFn: () => fetchArticle(url)
        })
    } catch (error) {
        console.error("Prefeched failed: ", error)
    }


    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
            {children}
        </HydrationBoundary>
    );
}