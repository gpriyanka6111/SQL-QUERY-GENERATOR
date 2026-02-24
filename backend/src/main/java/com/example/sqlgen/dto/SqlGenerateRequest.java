package com.example.sqlgen.dto;

import jakarta.validation.constraints.NotBlank;

public class SqlGenerateRequest {

    @NotBlank
    private String dialect;

    @NotBlank
    private String question;

    private SchemaDto schema;

    public String getDialect() {
        return dialect;
    }

    public void setDialect(String dialect) {
        this.dialect = dialect;
    }

    public String getQuestion() {
        return question;
    }

    public void setQuestion(String question) {
        this.question = question;
    }

    public SchemaDto getSchema() {
        return schema;
    }

    public void setSchema(SchemaDto schema) {
        this.schema = schema;
    }
}