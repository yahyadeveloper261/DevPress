
import TrendingArticles from "./TrendingArticles";
import PopularTopics from "./PopularTopics";
import TopWriters from "./TopWriters";

export default function HomeSidebar({
  tags = [],
  selectedTag,
  onTagSelect,
}) {
  return (
    <aside className="flex flex-col gap-6">

      <TrendingArticles />

      <PopularTopics
        tags={tags}
        selectedTag={selectedTag}
        onTagSelect={onTagSelect}
      />

      <TopWriters />

    </aside>
  );
}
