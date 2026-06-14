package com.examforge.dto;

public class AIGeneratorDTO {

    public static class GenerateRequest {
        private String topic;
        private String difficulty; // EASY, MEDIUM, HARD
        private String type; // MCQ or CODING
        private Integer count;

        public GenerateRequest() { this.count = 1; }

        public String getTopic() { return topic; }
        public void setTopic(String topic) { this.topic = topic; }
        public String getDifficulty() { return difficulty; }
        public void setDifficulty(String difficulty) { this.difficulty = difficulty; }
        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
        public Integer getCount() { return count; }
        public void setCount(Integer count) { this.count = count; }
    }

    public static class GeneratedQuestion {
        private String text;
        private String type;
        private String difficulty;
        private String topic;
        private String explanation;
        private java.util.List<GeneratedOption> options;
        private GeneratedCoding codingDetail;

        public String getText() { return text; }
        public void setText(String text) { this.text = text; }
        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
        public String getDifficulty() { return difficulty; }
        public void setDifficulty(String difficulty) { this.difficulty = difficulty; }
        public String getTopic() { return topic; }
        public void setTopic(String topic) { this.topic = topic; }
        public String getExplanation() { return explanation; }
        public void setExplanation(String explanation) { this.explanation = explanation; }
        public java.util.List<GeneratedOption> getOptions() { return options; }
        public void setOptions(java.util.List<GeneratedOption> options) { this.options = options; }
        public GeneratedCoding getCodingDetail() { return codingDetail; }
        public void setCodingDetail(GeneratedCoding codingDetail) { this.codingDetail = codingDetail; }
    }

    public static class GeneratedOption {
        private String text;
        private Boolean isCorrect;

        public String getText() { return text; }
        public void setText(String text) { this.text = text; }
        public Boolean getIsCorrect() { return isCorrect; }
        public void setIsCorrect(Boolean isCorrect) { this.isCorrect = isCorrect; }
    }

    public static class GeneratedCoding {
        private String starterCode;
        private String language;
        private String testCases;

        public String getStarterCode() { return starterCode; }
        public void setStarterCode(String starterCode) { this.starterCode = starterCode; }
        public String getLanguage() { return language; }
        public void setLanguage(String language) { this.language = language; }
        public String getTestCases() { return testCases; }
        public void setTestCases(String testCases) { this.testCases = testCases; }
    }
}
