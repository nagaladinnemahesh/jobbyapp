import {Component} from 'react'
import {MdLocationOn} from 'react-icons/md'
import {BsFillBriefcaseFill, BsStarFill} from 'react-icons/bs'
import {BiLinkExternal} from 'react-icons/bi'
import Cookies from 'js-cookie'
import Loader from 'react-loader-spinner'
import {withRouter} from 'react-router-dom'

import './index.css'

const apiStatusConstants = {
  initial: 'INITIAL',
  success: 'SUCCESS',
  failure: 'FAILURE',
  inProgress: 'IN_PROGRESS',
}

class JobItemDetails extends Component {
  state = {
    jobDetails: {},
    similarJobs: [],
    apiStatus: apiStatusConstants.initial,
  }

  componentDidMount() {
    this.getJobItemDetails()
  }

  getJobItemDetails = async () => {
    this.setState({apiStatus: apiStatusConstants.inProgress})
    const {match} = this.props
    const {params} = match
    const {id} = params

    const jwtToken = Cookies.get('jwt_token')
    const url = `https://apis.ccbp.in/jobs/${id}`
    const options = {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
    }

    const response = await fetch(url, options)
    if (response.ok) {
      const fetchedData = await response.json()
      const updatedJobDetails = {
        companyLogoUrl: fetchedData.job_details.company_logo_url,
        companyWebsiteUrl: fetchedData.job_details.company_website_url,
        employmentType: fetchedData.job_details.employment_type,
        id: fetchedData.job_details.id,
        jobDescription: fetchedData.job_details.job_description,
        skills: fetchedData.job_details.skills,
        lifeAtCompany: fetchedData.job_details.life_at_company,
        location: fetchedData.job_details.location,
        packagePerAnnum: fetchedData.job_details.package_per_annum,
        rating: fetchedData.job_details.rating,
        title: fetchedData.job_details.title,
      }

      const updatedSimilarJobs = fetchedData.similar_jobs.map(job => ({
        companyLogoUrl: job.company_logo_url,
        employmentType: job.employment_type,
        id: job.id,
        jobDescription: job.job_description,
        location: job.location,
        rating: job.rating,
        title: job.title,
      }))

      this.setState({
        jobDetails: updatedJobDetails,
        similarJobs: updatedSimilarJobs,
        apiStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({apiStatus: apiStatusConstants.failure})
    }
  }

  renderSkills = () => {
    const {jobDetails} = this.state
    return (
      <div>
        <h1 className="section-heading">Skills</h1>
        <ul className="skills-list">
          {jobDetails.skills.map(skill => (
            <li key={skill.name} className="skill-item">
              <img
                src={skill.image_url}
                alt={skill.name}
                className="skill-image"
              />
              <p className="skill-name">{skill.name}</p>
            </li>
          ))}
        </ul>
      </div>
    )
  }

  renderLifeAtCompany = () => {
    const {jobDetails} = this.state
    return (
      <div>
        <h1 className="section-heading">Life at Company</h1>
        <div className="life-at-company-container">
          <p>{jobDetails.lifeAtCompany.description}</p>
          <img
            src={jobDetails.lifeAtCompany.image_url}
            alt="life at company"
            className="life-at-company-image"
          />
        </div>
      </div>
    )
  }

  renderJobDetails = () => {
    const {jobDetails, similarJobs} = this.state
    return (
      <div className="job-details-container">
        <div className="job-header">
          <img
            src={jobDetails.companyLogoUrl}
            alt="company logo"
            className="company-logo"
          />
          <div>
            <h1>{jobDetails.title}</h1>
            <div className="rating-container">
              <BsStarFill className="rating-icon" />
              <p>{jobDetails.rating}</p>
            </div>
          </div>
        </div>
        <div className="location-package-container">
          <div className="location-container">
            <MdLocationOn className="icon" />
            <p>{jobDetails.location}</p>
            <BsFillBriefcaseFill className="icon" />
            <p>{jobDetails.employmentType}</p>
          </div>
          <p>{jobDetails.packagePerAnnum}</p>
        </div>
        <hr />
        <div className="description-container">
          <h1>Description</h1>
          <a
            href={jobDetails.companyWebsiteUrl}
            target="_blank"
            rel="noreferrer"
          >
            Visit <BiLinkExternal />
          </a>
          <p>{jobDetails.jobDescription}</p>
        </div>
        {this.renderSkills()}
        {this.renderLifeAtCompany()}

        <h1 className="section-heading">Similar Jobs</h1>
        <ul className="similar-jobs-list">
          {similarJobs.map(job => (
            <li key={job.id} className="similar-job-card">
              <img
                src={job.companyLogoUrl}
                alt="company logo"
                className="company-logo"
              />
              <h1>{job.title}</h1>
              <div className="rating-container">
                <BsStarFill className="rating-icon" />
                <p>{job.rating}</p>
              </div>
              <h1>Description</h1>
              <p>{job.jobDescription}</p>
              <div className="location-container">
                <MdLocationOn className="icon" />
                <p>{job.location}</p>
                <BsFillBriefcaseFill className="icon" />
                <p>{job.employmentType}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    )
  }

  renderLoader = () => (
    <div data-testid="loader" className="loader-container">
      <Loader type="ThreeDots" color="#000" height={50} width={50} />
    </div>
  )

  renderFailureView = () => (
    <div className="failure-view">
      <h1>Something went wrong</h1>
      <button type="button" onClick={this.getJobItemDetails}>
        Retry
      </button>
    </div>
  )

  renderJobDetailsContent = () => {
    const {apiStatus} = this.state
    switch (apiStatus) {
      case apiStatusConstants.success:
        return this.renderJobDetails()
      case apiStatusConstants.failure:
        return this.renderFailureView()
      case apiStatusConstants.inProgress:
        return this.renderLoader()
      default:
        return null
    }
  }

  render() {
    return (
      <div className="job-item-details">{this.renderJobDetailsContent()}</div>
    )
  }
}

export default withRouter(JobItemDetails)
