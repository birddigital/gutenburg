import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface BookAnalysisProps {
  id: string;
  bookContent: string;
}

interface Character {
  name: string;
  description: string;
}

interface AnalysisResult {
  characters?: Character[];
  language?: string;
  sentiment?: string; // Plain text response for sentiment
  summary?: string;
}

export default function BookAnalysis({ id, bookContent }: BookAnalysisProps) {
  const [analysisType, setAnalysisType] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async (type: string) => {
    setAnalysisType(type);
    setAnalysisResult(null);
    setError(null);

    try {
      const response = await fetch(`/api/analyzeText`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: bookContent,
          analysisType: type,
        }),
      });

      const data = await response.json();

      if (data.error) {
        setError(data.error);
      } else {
        if (type === 'sentiment') {
          setAnalysisResult({ sentiment: data.result });
        } else {
          setAnalysisResult(data.result);
        }
      }
    } catch {
      setError('Error performing text analysis');
    }
  };

  const renderResult = () => {
    if (!analysisResult) return null;

    switch (analysisType) {
      case 'character':
        return (
          <CardContent className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-200">
              Key Characters:
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {analysisResult.characters?.map((character, index) => (
                <Card
                  key={index}
                  className="bg-gray-700 text-gray-100 p-4 rounded-lg shadow-md"
                >
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-semibold text-gray-50">
                      {character.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-gray-300 text-sm">
                    {character.description}
                  </CardContent>
                </Card>
              )) || <p>No characters found.</p>}
            </div>
          </CardContent>
        );

      case 'language':
        return (
          <CardContent className="text-gray-300">
            <h3 className="text-lg font-semibold text-gray-200">
              Detected Language:
            </h3>
            <p>{analysisResult.language || 'Unknown'}</p>
          </CardContent>
        );
      case 'sentiment':
        return (
          <CardContent className="text-gray-300">
            <h3 className="text-lg font-semibold text-gray-200">
              Sentiment Analysis:
            </h3>
            <p>
              {analysisResult.sentiment ||
                'No sentiment information available.'}
            </p>
          </CardContent>
        );
      case 'summary':
        return (
          <CardContent className="text-gray-300">
            <h3 className="text-lg font-semibold text-gray-200">
              Plot Summary:
            </h3>
            <p>{analysisResult.summary || 'No summary available.'}</p>
          </CardContent>
        );
      default:
        return <p>No result available.</p>;
    }
  };

  return (
    <Card className="bg-gray-800 text-gray-100 shadow-lg p-6 space-y-6">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-gray-100">
          Analysis for Book ID: {id}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-4">
          <Button
            onClick={() => handleAnalyze('character')}
            className="bg-blue-600 text-white hover:bg-blue-700"
          >
            Identify Key Characters
          </Button>
          <Button
            onClick={() => handleAnalyze('language')}
            className="bg-purple-600 text-white hover:bg-purple-700"
          >
            Language Detection
          </Button>
          <Button
            onClick={() => handleAnalyze('sentiment')}
            className="bg-green-600 text-white hover:bg-green-700"
          >
            Sentiment Analysis
          </Button>
          <Button
            onClick={() => handleAnalyze('summary')}
            className="bg-orange-600 text-white hover:bg-orange-700"
          >
            Plot Summary
          </Button>
        </div>

        {error && <p className="text-red-500 mt-4">{error}</p>}

        {analysisResult ? (
          <div className="mt-6">
            <h3 className="text-lg font-semibold text-gray-200">
              Analysis Result:
            </h3>
            {renderResult()}
          </div>
        ) : (
          analysisType && (
            <p className="mt-4 text-gray-400">
              Loading {analysisType} analysis...
            </p>
          )
        )}
      </CardContent>
    </Card>
  );
}
