
package com.devondeck.dto;

public class EvaluationRequestDTO {

    private Integer rating;
    private String comment;

    public EvaluationRequestDTO() {
    }

    public EvaluationRequestDTO(Integer rating, String comment) {
        this.rating = rating;
        this.comment = comment;
    }

    public Integer getRating() {
        return rating;
    }

    public void setRating(Integer rating) {
        this.rating = rating;
    }

    public String getComment() {
        return comment;
    }

    public void setComment(String comment) {
        this.comment = comment;
    }
}
