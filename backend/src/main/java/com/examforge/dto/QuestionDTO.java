package com.examforge.dto;

import java.util.List;

public class QuestionDTO {

    public static class CreateQuestionRequest {
        private Long examId;
        private String type; // MCQ or CODING
        private String text;
        private String difficulty; // EASY, MEDIUM, HARD
        private String topic;
        private Integer marks;
        private String explanation;
        private List<OptionItem> options; // for MCQ
        private CodingDetail codingDetail; // for CODING

        public Long getExamId() { return examId; }
        public void setExamId(Long examId) { this.examId = examId; }
        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
        public String getText() { return text; }
        public void setText(String text) { this.text = text; }
        public String getDifficulty() { return difficulty; }
        public void setDifficulty(String difficulty) { this.difficulty = difficulty; }
        public String getTopic() { return topic; }
        public void setTopic(String topic) { this.topic = topic; }
        public Integer getMarks() { return marks; }
        public void setMarks(Integer marks) { this.marks = marks; }
        public String getExplanation() { return explanation; }
        public void setExplanation(String explanation) { this.explanation = explanation; }
        public List<OptionItem> getOptions() { return options; }
        public void setOptions(List<OptionItem> options) { this.options = options; }
        public CodingDetail getCodingDetail() { return codingDetail; }
        public void setCodingDetail(CodingDetail codingDetail) { this.codingDetail = codingDetail; }
    }

    public static class OptionItem {
        private String text;
        private Boolean isCorrect;

        public String getText() { return text; }
        public void setText(String text) { this.text = text; }
        public Boolean getIsCorrect() { return isCorrect; }
        public void setIsCorrect(Boolean isCorrect) { this.isCorrect = isCorrect; }
    }

    public static class CodingDetail {
        private String starterCode;
        private String language;
        private String testCases; // JSON
        private Integer timeLimit;
        private Integer memoryLimit;

        public String getStarterCode() { return starterCode; }
        public void setStarterCode(String starterCode) { this.starterCode = starterCode; }
        public String getLanguage() { return language; }
        public void setLanguage(String language) { this.language = language; }
        public String getTestCases() { return testCases; }
        public void setTestCases(String testCases) { this.testCases = testCases; }
        public Integer getTimeLimit() { return timeLimit; }
        public void setTimeLimit(Integer timeLimit) { this.timeLimit = timeLimit; }
        public Integer getMemoryLimit() { return memoryLimit; }
        public void setMemoryLimit(Integer memoryLimit) { this.memoryLimit = memoryLimit; }
    }

    public static class QuestionResponse {
        private Long id;
        private String type;
        private String text;
        private String difficulty;
        private String topic;
        private Integer marks;
        private String explanation;
        private List<OptionResponse> options;
        private CodingDetail codingDetail;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
        public String getText() { return text; }
        public void setText(String text) { this.text = text; }
        public String getDifficulty() { return difficulty; }
        public void setDifficulty(String difficulty) { this.difficulty = difficulty; }
        public String getTopic() { return topic; }
        public void setTopic(String topic) { this.topic = topic; }
        public Integer getMarks() { return marks; }
        public void setMarks(Integer marks) { this.marks = marks; }
        public String getExplanation() { return explanation; }
        public void setExplanation(String explanation) { this.explanation = explanation; }
        public List<OptionResponse> getOptions() { return options; }
        public void setOptions(List<OptionResponse> options) { this.options = options; }
        public CodingDetail getCodingDetail() { return codingDetail; }
        public void setCodingDetail(CodingDetail codingDetail) { this.codingDetail = codingDetail; }
    }

    public static class OptionResponse {
        private Long id;
        private String text;
        private Boolean isCorrect;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getText() { return text; }
        public void setText(String text) { this.text = text; }
        public Boolean getIsCorrect() { return isCorrect; }
        public void setIsCorrect(Boolean isCorrect) { this.isCorrect = isCorrect; }
    }
}
