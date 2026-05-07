"""
Analyzer for processing GitHub profiles, extracting languages/frameworks,
and inferring technical skills based on repository telemetry.
"""
import httpx
from typing import Dict, Any

class GitHubAnalyzer:
    """
    Connects to the GitHub API to analyze user repositories and activity.
    Infers applicable skillset and returns standardized scores based on commits,
    lines of code, and stars.
    """
    
    GITHUB_API_BASE = "https://api.github.com/users/{username}/repos"

    @classmethod
    async def analyze_repositories(cls, github_username: str) -> Dict[str, float]:
        """
        Analyzes public repositories of a given github username and returns an
        inferred map of skill names to scores.
        
        Args:
            github_username: User's GitHub handle.
            
        Returns:
            Dict mapping detected technologies to a calculated theoretical score (0-100).
        """
        async with httpx.AsyncClient() as client:
            url = cls.GITHUB_API_BASE.format(username=github_username)
            # A personal access token should ideally be passed in headers to avoid rate limits
            response = await client.get(url, params={"per_page": 100, "sort": "updated"})
            
            if response.status_code != 200:
                raise Exception(f"Failed to fetch GitHub data: {response.status_code}")
                
            repos = response.json()
            
            # Simple aggregation tracking
            language_stats = {}
            topic_stats = {}
            
            for repo in repos:
                if repo.get("fork"):
                    continue # Skip forked repos for baseline original skills
                    
                size = repo.get("size", 1)  # kilobytes
                stars = repo.get("stargazers_count", 0)
                lang = repo.get("language")
                topics = repo.get("topics", [])
                
                # Weight repo by size and popularity
                repo_weight = 1 + (size / 1000) + (stars * 0.5)
                
                if lang:
                    lang = lang.lower()
                    language_stats[lang] = language_stats.get(lang, 0) + repo_weight
                    
                for topic in topics:
                    topic = topic.lower()
                    topic_stats[topic] = topic_stats.get(topic, 0) + repo_weight
            
            # Combine dicts
            combined = {**language_stats, **topic_stats}
            
            # Normalize scores to a 0-100 range based roughly on a ceiling cap
            # Max theoretical repo_weight sum cap (e.g. 500)
            CAP = 500.0
            
            inferred_skills = {}
            for skill_name, raw_weight in combined.items():
                normalized = min((raw_weight / CAP) * 100.0, 100.0)
                # Give a baseline of at least 20 if the skill was detected at all
                inferred_skills[skill_name] = max(20.0, round(normalized, 2))
                
            return inferred_skills
