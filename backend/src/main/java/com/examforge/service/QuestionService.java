package com.examforge.service;

import com.examforge.dto.QuestionDTO;
import com.examforge.entity.*;
import com.examforge.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class QuestionService {

    @Autowired
    private QuestionRepository questionRepository;

    @Autowired
    private QuestionOptionRepository optionRepository;

    @Autowired
    private CodingQuestionRepository codingQuestionRepository;

    @Autowired
    private ExamRepository examRepository;

    @Transactional
    public QuestionDTO.QuestionResponse createQuestion(QuestionDTO.CreateQuestionRequest request) {
        Exam exam = null;
        if (request.getExamId() != null) {
            exam = examRepository.findById(request.getExamId())
                    .orElseThrow(() -> new RuntimeException("Exam not found"));
        }

        Question question = new Question();
        question.setExam(exam);
        question.setType(Question.QuestionType.valueOf(request.getType()));
        question.setText(request.getText());
        question.setDifficulty(Question.Difficulty.valueOf(request.getDifficulty()));
        question.setTopic(request.getTopic());
        question.setMarks(request.getMarks());
        question.setExplanation(request.getExplanation());

        question = questionRepository.save(question);

        if (request.getType().equals("MCQ") && request.getOptions() != null) {
            for (QuestionDTO.OptionItem optItem : request.getOptions()) {
                QuestionOption option = new QuestionOption(question, optItem.getText(), optItem.getIsCorrect());
                optionRepository.save(option);
            }
        }

        if (request.getType().equals("CODING") && request.getCodingDetail() != null) {
            CodingQuestion cq = new CodingQuestion();
            cq.setQuestion(question);
            cq.setStarterCode(request.getCodingDetail().getStarterCode());
            cq.setLanguage(request.getCodingDetail().getLanguage());
            cq.setTestCases(request.getCodingDetail().getTestCases());
            cq.setTimeLimit(request.getCodingDetail().getTimeLimit());
            cq.setMemoryLimit(request.getCodingDetail().getMemoryLimit());
            codingQuestionRepository.save(cq);
        }

        return toQuestionResponse(question);
    }

    public List<QuestionDTO.QuestionResponse> getQuestionsByExam(Long examId) {
        return questionRepository.findByExamId(examId).stream()
                .map(this::toQuestionResponse)
                .collect(Collectors.toList());
    }

    public QuestionDTO.QuestionResponse getQuestionById(Long id) {
        Question question = questionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Question not found"));
        return toQuestionResponse(question);
    }

    @Transactional
    public void deleteQuestion(Long id) {
        questionRepository.deleteById(id);
    }

    public QuestionDTO.QuestionResponse toQuestionResponse(Question question) {
        QuestionDTO.QuestionResponse response = new QuestionDTO.QuestionResponse();
        response.setId(question.getId());
        response.setType(question.getType().name());
        response.setText(question.getText());
        response.setDifficulty(question.getDifficulty().name());
        response.setTopic(question.getTopic());
        response.setMarks(question.getMarks());
        response.setExplanation(question.getExplanation());

        List<QuestionOption> options = optionRepository.findByQuestionId(question.getId());
        List<QuestionDTO.OptionResponse> optionResponses = options.stream().map(opt -> {
            QuestionDTO.OptionResponse optResp = new QuestionDTO.OptionResponse();
            optResp.setId(opt.getId());
            optResp.setText(opt.getText());
            optResp.setIsCorrect(opt.getIsCorrect());
            return optResp;
        }).collect(Collectors.toList());
        response.setOptions(optionResponses);

        codingQuestionRepository.findByQuestionId(question.getId()).ifPresent(cq -> {
            QuestionDTO.CodingDetail cd = new QuestionDTO.CodingDetail();
            cd.setStarterCode(cq.getStarterCode());
            cd.setLanguage(cq.getLanguage());
            cd.setTestCases(cq.getTestCases());
            cd.setTimeLimit(cq.getTimeLimit());
            cd.setMemoryLimit(cq.getMemoryLimit());
            response.setCodingDetail(cd);
        });

        return response;
    }
}
